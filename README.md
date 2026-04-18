# JobTrail

A privacy-first, local-only browser extension for tracking job applications. Auto-detects job postings on LinkedIn, Indeed, Glassdoor, and 15+ other sites. Save, organize, and track your applications without ever uploading your data.

## Why?

Every job tracker out there wants you to create an account, upload your resume, and pay $30/month. JobTrail stores everything in your browser's local storage. Zero servers. Zero accounts. Zero data leaving your machine.

## Features

- **Auto-detect job postings** on LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Workday, ZipRecruiter, Dice, and more
- **One-click save** via an injected button on job pages
- **Kanban board** — drag and drop jobs between status columns (Bookmarked → Applied → Screening → Interviewing → Offer)
- **List view** — sortable table with full-text search and status filters
- **Analytics dashboard** — pipeline funnel, weekly activity chart, response rate, source breakdown
- **Dark mode** — system, light, or dark theme
- **Export/Import** — JSON and CSV export for portability, JSON import with dedup
- **Side panel UI** — lives alongside your browsing, doesn't take over tabs
- **100% local** — all data in `chrome.storage.local`, no network requests

## Tech Stack

- **[WXT](https://wxt.dev/)** — browser extension framework (Vite-based, Manifest V3)
- **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Zustand** — state management with chrome.storage persistence
- **@dnd-kit** — accessible drag-and-drop for the Kanban board
- **Recharts** — analytics charts

## Architecture

```
src/
├── entrypoints/
│   ├── background.ts          # Service worker: messaging, badge, side panel
│   ├── popup/                 # Quick-glance popup with stats + manual add
│   ├── sidepanel/             # Primary UI: Kanban, List, Analytics, Settings
│   ├── linkedin.content.ts    # Content script: LinkedIn parser + save button
│   ├── indeed.content.ts      # Content script: Indeed
│   ├── glassdoor.content.ts   # Content script: Glassdoor
│   ├── ats.content.ts         # Content script: Greenhouse, Lever, Workday
│   └── generic.content.ts     # Content script: fallback for 13+ other sites
├── components/                # Shared React components
├── hooks/                     # useTheme
├── types/                     # TypeScript interfaces (JobApplication, etc.)
└── utils/
    ├── store.ts               # Zustand store with chrome.storage sync
    ├── storage.ts             # WXT storage item definitions
    ├── export-import.ts       # JSON/CSV export and import
    ├── dates.ts               # Date formatting utilities
    ├── content-script-ui.tsx  # Save button injection logic
    └── parsers/               # Site-specific job page parsers
        ├── linkedin.ts
        ├── indeed.ts
        ├── glassdoor.ts
        ├── greenhouse.ts
        ├── lever.ts
        ├── workday.ts
        └── generic.ts        # JSON-LD / meta tag fallback
```

### Key Design Decisions

- **Side panel over popup** as primary UI — popups close on click-away, terrible for Kanban drag-and-drop
- **WXT storage watchers + Zustand** — content script saves a job, side panel updates automatically without manual message passing
- **Separate content scripts per site** — Chrome only injects the relevant parser on each domain
- **Multi-selector fallback chains** in parsers — resilient when sites change their DOM
- **JSON-LD as universal fallback** — many job sites embed schema.org `JobPosting` structured data

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Development

```bash
npm install
npm run dev
```

This starts WXT in dev mode with hot reload. Load the extension from `.output/chrome-mv3` in `chrome://extensions` (Developer mode).

### Production Build

```bash
npm run build
```

Output is in `.output/chrome-mv3`. Load as unpacked extension or zip for Chrome Web Store:

```bash
npm run zip
```

## Data Model

Each job application tracks:

| Field | Description |
|-------|-------------|
| title, company, location | Core job details |
| url | Original posting URL (used for dedup) |
| source | Where it was found (linkedin, indeed, manual, etc.) |
| status | bookmarked → applied → screening → interviewing → offer / rejected / withdrawn / ghosted |
| salary, notes, tags | Optional metadata |
| events[] | Timeline of every status change with timestamps |
| contactName, contactEmail | Recruiter/hiring manager info |

## Privacy

JobTrail makes **zero network requests**. All data is stored in `chrome.storage.local` and never leaves your browser. The export feature produces local files — no cloud sync, no analytics, no telemetry.

## License

MIT
