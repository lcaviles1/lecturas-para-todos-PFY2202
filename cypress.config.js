import { defineConfig } from 'cypress';
import coverageTask from '@cypress/code-coverage/task.js';

export default defineConfig({
  video: false,
  viewportWidth: 1380,
  viewportHeight: 980,
  e2e: {
    baseUrl: 'http://127.0.0.1:4173',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents(on, config) {
      coverageTask(on, config);
      return config;
    },
  },
});
