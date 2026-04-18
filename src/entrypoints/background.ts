import { jobsStorage } from '../utils/storage';
import type { Message } from '../types/messages';
import type { JobApplication, ParsedJobData } from '../types/job';
import { nanoid } from 'nanoid';

// Store the most recently detected job per tab
const detectedJobs = new Map<number, ParsedJobData>();

export default defineBackground(() => {
  // Open side panel when extension icon is clicked
  browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

  browser.runtime.onMessage.addListener(
    (message: Message, sender, sendResponse) => {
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
          return true;
        }

        case 'GET_JOB_STATUS': {
          jobsStorage.getValue().then((jobs) => {
            const job = jobs.find((j) => j.url === message.url);
            sendResponse({ status: job?.status ?? null });
          });
          return true;
        }

        case 'JOB_DETECTED': {
          const tabId = sender.tab?.id;
          if (tabId != null) {
            detectedJobs.set(tabId, message.data);
          }
          // Show badge indicator
          browser.action.setBadgeText({ text: '+', tabId: tabId });
          browser.action.setBadgeBackgroundColor({ color: '#2563eb', tabId: tabId });

          // Forward to side panel / popup so they can show the banner live
          browser.runtime
            .sendMessage({ type: 'JOB_DETECTED', data: message.data })
            .catch(() => {});
          break;
        }

        case 'GET_DETECTED_JOB': {
          browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
            const tabId = tabs[0]?.id;
            const detected = tabId != null ? detectedJobs.get(tabId) ?? null : null;
            sendResponse({ detected });
          });
          return true;
        }
      }
    },
  );

  // When the user switches tabs, notify the side panel of any detected job
  browser.tabs.onActivated.addListener(({ tabId }) => {
    const detected = detectedJobs.get(tabId) ?? null;
    browser.runtime
      .sendMessage({ type: 'JOB_DETECTED', data: detected })
      .catch(() => {});
  });

  // Clean up when tabs close
  browser.tabs.onRemoved.addListener((tabId) => {
    detectedJobs.delete(tabId);
  });
});
