import { Buffer } from 'node:buffer';
import path from 'node:path';
import {
    extractJiraKey,
    getExecutionMap,
    mapPlaywrightStatus,
    updateExecutionStatus,
    uploadExecutionEvidence
} from './zephyrExecutions.js';

function safeFileName(value) {
    return value.replace(/[^A-Za-z0-9._-]/g, '_');
}

function createEvidenceFiles(jiraKey, runId, testResult) {
    const summary = {
        jiraKey,
        title: testResult.title,
        status: testResult.status,
        expectedStatus: testResult.expectedStatus,
        duration: testResult.duration,
        retry: testResult.retry,
        errors: (testResult.errors ?? []).map(error => ({
            message: error.message,
            stack: error.stack
        }))
    };

    const evidence = [{
        filename: `playwright-${jiraKey}-${runId}-summary.json`,
        contentType: 'application/json',
        body: Buffer.from(JSON.stringify(summary, null, 2), 'utf8')
    }];

    for (const [index, attachment] of (testResult.attachments ?? []).entries()) {
        if (!attachment.path && !attachment.body) {
            throw new Error(
                `Playwright attachment "${attachment.name}" has no file content`
            );
        }

        const sourceName = attachment.path
            ? path.basename(attachment.path)
            : attachment.name || `attachment-${index + 1}`;
        const extension = path.extname(sourceName);
        const baseName = path.basename(sourceName, extension);

        evidence.push({
            path: attachment.path,
            body: attachment.body,
            contentType: attachment.contentType,
            filename: `playwright-${jiraKey}-${runId}-${index + 1}-${safeFileName(baseName)}${safeFileName(extension)}`
        });
    }

    return evidence;
}

class ZephyrReporter {
    constructor() {
        this.testResults = new Map();
        this.duplicateKeys = new Set();
        this.runId = new Date().toISOString().replace(/[:.]/g, '-');
    }

    onTestEnd(test, result) {
        const jiraKey = extractJiraKey(test.titlePath().join(' '));
        if (!jiraKey) {
            return;
        }

        const previousResult = this.testResults.get(jiraKey);
        if (previousResult && previousResult.testId !== test.id) {
            this.duplicateKeys.add(jiraKey);
        }

        this.testResults.set(jiraKey, {
            testId: test.id,
            title: test.title,
            status: result.status,
            expectedStatus: test.expectedStatus,
            duration: result.duration,
            retry: result.retry,
            errors: result.errors,
            attachments: result.attachments
        });
    }

    async onEnd() {
        const mappedTests = [...this.testResults.entries()];
        if (mappedTests.length === 0) {
            console.log('No Playwright tests with Jira keys; Zephyr status update skipped.');
            return;
        }

        let executionMap;
        let target;
        try {
            ({ executionMap, target } = await getExecutionMap());
        } catch (error) {
            console.error(`Unable to retrieve Zephyr executions: ${error.message}`);
            throw error;
        }
        const dryRun = process.env.ZEPHYR_DRY_RUN === 'true';
        const errors = [];

        for (const [jiraKey, testResult] of mappedTests) {
            if (this.duplicateKeys.has(jiraKey)) {
                errors.push(`${jiraKey}: multiple Playwright tests map to the same Zephyr execution`);
                continue;
            }

            const statusId = mapPlaywrightStatus(
                testResult.status,
                testResult.expectedStatus
            );
            const execution = executionMap.get(jiraKey);
            if (!execution) {
                errors.push(`${jiraKey}: no Zephyr execution found in the selected folder`);
                continue;
            }

            const evidenceFiles = createEvidenceFiles(
                jiraKey,
                this.runId,
                testResult
            );

            if (dryRun) {
                if (statusId === null) {
                    console.log(`${jiraKey}: status would remain unchanged.`);
                } else {
                    console.log(
                        `Dry run: ${jiraKey} would be updated to ${statusId === 1 ? 'PASS' : 'FAIL'}`
                    );
                }
                for (const evidence of evidenceFiles) {
                    console.log(`Dry run: ${jiraKey} would attach ${evidence.filename}`);
                }
                continue;
            }

            if (statusId === null) {
                console.log(
                    `${jiraKey}: Playwright status "${testResult.status}" does not map to a Zephyr status; unchanged.`
                );
            } else {
                try {
                    await updateExecutionStatus(
                        execution,
                        testResult.status,
                        target,
                        testResult.expectedStatus
                    );
                    console.log(
                        `${jiraKey}: Zephyr execution updated to ${statusId === 1 ? 'PASS' : 'FAIL'}`
                    );
                } catch (error) {
                    errors.push(`${jiraKey} status: ${error.message}`);
                }
            }

            for (const evidence of evidenceFiles) {
                try {
                    await uploadExecutionEvidence(execution, target, evidence);
                    console.log(`${jiraKey}: attached ${evidence.filename}`);
                } catch (error) {
                    errors.push(`${jiraKey} attachment ${evidence.filename}: ${error.message}`);
                }
            }
        }

        if (errors.length) {
            for (const error of errors) {
                console.error(`Zephyr update failed: ${error}`);
            }
            throw new Error(`Failed to update ${errors.length} Zephyr execution(s)`);
        }
    }
}

export default ZephyrReporter;
