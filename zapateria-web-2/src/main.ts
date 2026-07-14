import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Suppress known Chrome internal and extension errors to keep developer console clean
const IGNORED_ERRORS = [
  'GenAIWebpageEligibilityService',
  'content-script-utils',
  'Could not establish connection',
  'Receiving end does not exist'
];

function shouldIgnoreError(error: any): boolean {
  if (!error) return false;
  const errorString = typeof error === 'string' 
    ? error 
    : (error.stack || error.message || String(error));
  return IGNORED_ERRORS.some(term => errorString.includes(term));
}

window.addEventListener('unhandledrejection', (event) => {
  if (shouldIgnoreError(event.reason)) {
    event.preventDefault();
    event.stopPropagation();
  }
});

window.addEventListener('error', (event) => {
  if (shouldIgnoreError(event.error) || shouldIgnoreError(event.message)) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
