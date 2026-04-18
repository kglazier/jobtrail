import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
  manifest: {
    name: 'JobTrail',
    description:
      'Privacy-first, local-only job application tracker. Auto-detect postings, track applications, never upload your data.',
    version: '1.0.0',
    permissions: ['storage', 'activeTab', 'sidePanel'],
    host_permissions: [
      '*://*.linkedin.com/*',
      '*://*.indeed.com/*',
      '*://*.glassdoor.com/*',
      '*://*.glassdoor.co.uk/*',
      '*://*.greenhouse.io/*',
      '*://*.lever.co/*',
      '*://*.myworkdayjobs.com/*',
      '*://*.ziprecruiter.com/*',
      '*://*.dice.com/*',
      '*://*.monster.com/*',
      '*://*.wellfound.com/*',
      '*://*.angel.co/*',
      '*://*.simplyhired.com/*',
      '*://*.builtin.com/*',
      '*://*.ycombinator.com/*',
      '*://*.careers-page.com/*',
      '*://*.jobvite.com/*',
      '*://*.smartrecruiters.com/*',
      '*://*.icims.com/*',
      '*://*.ashbyhq.com/*',
    ],
    icons: {
      16: 'icon-16.svg',
      32: 'icon-32.svg',
      48: 'icon-48.svg',
      128: 'icon-128.svg',
    },
    action: {
      default_title: 'JobTrail',
      default_icon: {
        16: 'icon-16.svg',
        32: 'icon-32.svg',
        48: 'icon-48.svg',
        128: 'icon-128.svg',
      },
    },
    side_panel: {
      default_path: 'sidepanel.html',
    },
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
