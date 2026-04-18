import { jobsStorage } from '../utils/storage';
import type { Message } from '../types/messages';
import type { JobApplication } from '../types/job';
import { nanoid } from 'nanoid';

export default defineBackground(() => {
  // Open side panel when extension icon is clicked
  browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

  browser.runtime.onMessage.addListener(
    (message: Message, _sender, sendResponse) => {
      switch (message.type) {
        case 'SAVE_JOB': {
          jobsStorage.getValue().then((jobs) => {
            const existing = jobs.find((j) => j.url === message.data.url);
            if (existing) {
              sendResponse({ success: true, job: existing, alreadySaved: true });
              return;
            }
            const now = new Date().toISOString();
            const job: JobApplication = {
              id: nanoid(),
              ...message.data,
              status: 'bookmarked',
              notes: '',
              tags: [],
              dateFound: now,
              dateUpdated: now,
              events: [{ id: nanoid(), date: now, toStatus: 'bookmarked' }],
            };
            jobsStorage.setValue([...jobs, job]).then(() => {
              sendResponse({ success: true, job, alreadySaved: false });
            });
          });
          return true; // async response
        }

        case 'GET_JOB_STATUS': {
          jobsStorage.getValue().then((jobs) => {
            const job = jobs.find((j) => j.url === message.url);
            sendResponse({ status: job?.status ?? null });
          });
          return true;
        }

        case 'JOB_DETECTED': {
          // Update badge to show a job is detectable on this page
          browser.action.setBadgeText({ text: '!' });
          browser.action.setBadgeBackgroundColor({ color: '#3b82f6' });
          break;
        }
      }
    },
  );
});
