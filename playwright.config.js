import { defineConfig } from '@playwright/test';
import { config } from './utils/config.js';
import fs from 'fs';

const reportBaseFolder = 'Report-Result';

// Detect selected project
const projectArg = process.argv
    .find(arg => arg.startsWith('--project='))
    ?.split('=')[1]
    ?.toUpperCase();

// Determine report type
const reportPrefix =
    projectArg === 'UI'
        ? 'UI-Report-'
        : projectArg === 'API'
        ? 'API-Report-'
        : 'FULL-Report-';

// Create Report-Result folder
if (!fs.existsSync(reportBaseFolder)) {
    fs.mkdirSync(reportBaseFolder, { recursive: true });
}

// Existing report folders
const existingReports = fs
    .readdirSync(reportBaseFolder)
    .filter(folder => folder.startsWith(reportPrefix));

// Increment report number
const nextRun =
    existingReports.length > 0
        ? Math.max(
              ...existingReports.map(folder => {
                  const num = Number(
                      folder.replace(reportPrefix, '')
                  );
                  return isNaN(num) ? 0 : num;
              })
          ) + 1
        : 1;

export default defineConfig({
    // Playwright artifacts
    outputDir: 'test-results',

    reporter: [
        [
            'html',
            {
                outputFolder: `${reportBaseFolder}/${reportPrefix}${nextRun}`,
                open: 'always'
            }
        ],
        ['json', { outputFile: 'test-results.json' }],
        ['./integrations/zephyrReporter.js']
    ],

    use: {
        ignoreHTTPSErrors: true
    },

    projects: [
        {
            name: 'API',

            testMatch: '**/tests/api/**/*.spec.js',

            use: {
                baseURL: config.urls.baseUrlHosel,
                headless: true,
                screenshot: 'off',
                video: 'off',
                trace: 'off'
            }
        },

        {
            name: 'UI',

            testMatch: '**/tests/ui/**/*.spec.js',

            use: {
                baseURL: config.urls.baseUrlHosel,
                headless: false,
                screenshot: 'only-on-failure',
                video: 'on',
                trace: 'retain-on-failure'
            }
        }
    ]
});