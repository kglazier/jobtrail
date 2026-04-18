import ReactDOM from 'react-dom/client';
import { SaveButton } from '../components/content/SaveButton';
import type { ParsedJobData } from '../types/job';

/**
 * Inject the SaveButton into the page near a given anchor element.
 * Uses a container div with a known class so we can clean up on re-inject.
 */
export function injectSaveButton(
  jobData: ParsedJobData,
  anchorSelector: string[],
): (() => void) | null {
  // Remove any existing button
  document.querySelector('.jobtrail-container')?.remove();

  // Find anchor element
  let anchor: Element | null = null;
  for (const sel of anchorSelector) {
    anchor = document.querySelector(sel);
    if (anchor) break;
  }

  if (!anchor) {
    // Fallback: inject as fixed button in corner
    return injectFixedButton(jobData);
  }

  const container = document.createElement('div');
  container.className = 'jobtrail-container';
  container.style.cssText = 'display:inline-block;margin:8px 0;';
  anchor.insertAdjacentElement('afterend', container);

  injectStyles();
  const root = ReactDOM.createRoot(container);
  root.render(<SaveButton jobData={jobData} />);

  return () => {
    root.unmount();
    container.remove();
  };
}

/**
 * Fallback: inject a fixed-position button in the bottom-right corner.
 */
function injectFixedButton(jobData: ParsedJobData): () => void {
  document.querySelector('.jobtrail-container')?.remove();

  const container = document.createElement('div');
  container.className = 'jobtrail-container';
  container.style.cssText =
    'position:fixed;bottom:20px;right:20px;z-index:999999;';
  document.body.appendChild(container);

  injectStyles();
  const root = ReactDOM.createRoot(container);
  root.render(<SaveButton jobData={jobData} />);

  return () => {
    root.unmount();
    container.remove();
  };
}

let stylesInjected = false;
function injectStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
.jobtrail-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 8px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  border: none;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.jobtrail-btn-save {
  background: #2563eb;
  color: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.15);
}
.jobtrail-btn-save:hover {
  background: #1d4ed8;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
}
.jobtrail-btn-save:disabled { opacity: 0.7; cursor: wait; }
.jobtrail-btn-saved {
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  cursor: default;
}
@keyframes jobtrail-spin { to { transform: rotate(360deg); } }
.jobtrail-spin { animation: jobtrail-spin 0.8s linear infinite; }
  `;
  document.head.appendChild(style);
}

/**
 * Notify background script that a job was detected.
 */
export function notifyJobDetected(jobData: ParsedJobData) {
  browser.runtime.sendMessage({ type: 'JOB_DETECTED', data: jobData }).catch(() => {});
}
