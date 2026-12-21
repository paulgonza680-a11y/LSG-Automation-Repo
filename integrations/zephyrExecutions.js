import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {
    resolveZephyrTarget,
    zephyrGet,
    zephyrPut,
    zephyrPostForm
} from './zephyrConnection.js';

const JIRA_KEY_PATTERN = /\b[A-Z][A-Z0-9]+-\d+\b/;
const ZEPHYR_STATUS_IDS = {
    passed: 1,
    failed: 2,
    timedOut: 2
};

function extractJiraKey(value) {
    const match = value?.match(JIRA_KEY_PATTERN);
    return match?.[0] ?? null;
}

function collectJsonTestTitles(value, titles = []) {
    if (!value || typeof value !== 'object') {
        return titles;
    }

    if (typeof value.title === 'string') {
        titles.push(value.title);
    }

    for (const child of Object.values(value)) {
        if (Array.isArray(child) || typeof child === 'object') {
            collectJsonTestTitles(child, titles);
        }
    }

    return titles;
}

function findSpecFiles(directory) {
    const files = [];

    if (!fs.existsSync(directory)) {
        return files;
    }

    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            files.push(...findSpecFiles(entryPath));
        } else if (entry.isFile() && entry.name.endsWith('.spec.js')) {
            files.push(entryPath);
        }
    }

    return files;
}

function extractSourceTestTitles(testsDirectory) {
    const titles = [];
    const testDeclaration =
        /\btest\s*\(\s*(?:["']([^"'\r\n]+)["']|`([^`\r\n]+)`)/g;

    for (const file of findSpecFiles(testsDirectory)) {
        const source = fs.readFileSync(file, 'utf8');

        for (const match of source.matchAll(testDeclaration)) {
            titles.push(match[1] ?? match[2]);
        }
    }

    return titles;
}

function mapPlaywrightTests(executionMap, options = {}) {
    const { resultsPath, testsDirectory = 'tests' } = options;
    let titles = [];

    if (resultsPath && fs.existsSync(resultsPath)) {
        const report = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
        titles = collectJsonTestTitles(report);
    } else if (fs.existsSync('test-results.json')) {
        const report = JSON.parse(fs.readFileSync('test-results.json', 'utf8'));
        titles = collectJsonTestTitles(report);
    } else {
        titles = extractSourceTestTitles(testsDirectory);
    }

    const mappedTests = [];

    for (const title of titles) {
        const jiraKey = extractJiraKey(title);
        if (!jiraKey) {
            continue;
        }

        const execution = executionMap.get(jiraKey);
        mappedTests.push({
            jiraKey,
            playwrightTitle: title,
            executionId: execution?.executionId ?? null,
            status: execution?.status ?? 'NOT_FOUND_IN_FOLDER'
        });
    }

    const duplicateKeys = mappedTests
        .map(item => item.jiraKey)
        .filter((jiraKey, index, keys) => keys.indexOf(jiraKey) !== index);

    if (duplicateKeys.length) {
        throw new Error(
            `Duplicate Playwright mapping found: ${[...new Set(duplicateKeys)].join(', ')}`
        );
    }

    return mappedTests;
}

async function getExecutions(target) {
    const { executionMap, target: resolvedTarget } =
        await getExecutionMap(target);
    const playwrightMappings = mapPlaywrightTests(executionMap);

    console.log('\nPlaywright-to-Zephyr mappings:');
    console.table(playwrightMappings);

    return {
        executionMap,
        playwrightMappings
    };
}

async function getExecutionMap(target) {
    const resolvedTarget = target ?? await resolveZephyrTarget();
    const path =
        `/public/rest/api/1.0/executions/search/folder/${resolvedTarget.folderId}`;
    const params = {
        projectId: resolvedTarget.projectId,
        versionId: resolvedTarget.versionId,
        cycleId: resolvedTarget.cycleId
    };

    console.log('Retrieving Zephyr executions inside the folder...');

    const data = await zephyrGet(path, params);
    if (!Array.isArray(data.searchObjectList)) {
        throw new Error('Unexpected Zephyr execution response format');
    }

    const executionMap = new Map();

    for (const item of data.searchObjectList) {
        const jiraKey = item.issueKey;
        const executionId = item.execution?.id;

        if (!jiraKey || !executionId) {
            continue;
        }

        if (executionMap.has(jiraKey)) {
            throw new Error(`Duplicate Jira test case found: ${jiraKey}`);
        }

        executionMap.set(jiraKey, {
            executionId,
            issueId: item.execution.issueId,
            status: item.execution.status?.name,
            cycleId: item.execution.cycleId,
            folderId: item.execution.folderId
        });
    }

    console.log(`Executions found: ${executionMap.size}`);
    console.table(
        [...executionMap.entries()].map(([jiraKey, execution]) => ({
            jiraKey,
            executionId: execution.executionId,
            status: execution.status
        }))
    );

    return { executionMap, target: resolvedTarget };
}

function mapPlaywrightStatus(status, expectedStatus = 'passed') {
    if (status === 'skipped' || status === 'interrupted') {
        return null;
    }

    if (!Object.hasOwn(ZEPHYR_STATUS_IDS, status)) {
        return null;
    }

    return status === expectedStatus ? 1 : 2;
}

async function updateExecutionStatus(
    execution,
    status,
    target,
    expectedStatus = 'passed'
) {
    if (!execution?.executionId) {
        throw new Error('Cannot update Zephyr execution without an execution ID');
    }

    const statusId = mapPlaywrightStatus(status, expectedStatus);
    if (statusId === null) {
        throw new Error(`Unsupported Playwright status: ${status}`);
    }

    const resolvedTarget = target ?? await resolveZephyrTarget();
    const path = `/public/rest/api/1.0/execution/${execution.executionId}`;
    const cycleId = execution.cycleId ?? resolvedTarget.cycleId;
    const params = {
        issueId: execution.issueId,
        projectId: resolvedTarget.projectId
    };

    return zephyrPut(path, params, {
        cycleId,
        id: execution.executionId,
        issueId: execution.issueId,
        projectId: resolvedTarget.projectId,
        status: { id: String(statusId) },
        versionId: resolvedTarget.versionId
    });
}

async function uploadExecutionEvidence(execution, target, evidence) {
    if (!execution?.executionId || !execution.issueId) {
        throw new Error('Cannot attach evidence without execution and issue IDs');
    }

    const params = {
        entityId: execution.executionId,
        entityName: 'execution',
        projectId: target.projectId,
        issueId: execution.issueId,
        cycleId: execution.cycleId ?? target.cycleId,
        versionId: target.versionId,
        comment: 'Playwright-automated-evidence'
    };

    const content = evidence.path
        ? await fs.promises.readFile(evidence.path)
        : evidence.body;

    if (!content) {
        throw new Error(`Evidence "${evidence.filename}" has no file content`);
    }

    const formData = new FormData();
    formData.append(
        'file',
        new Blob([content], {
            type: evidence.contentType || 'application/octet-stream'
        }),
        evidence.filename
    );

    return zephyrPostForm(
        '/public/rest/api/1.0/attachment',
        params,
        formData
    );
}

const isDirectExecution =
    process.argv[1] &&
    import.meta.url === new URL(
        `file:///${process.argv[1].replace(/\\/g, '/')}`
    ).href;

if (isDirectExecution) {
    getExecutions()
        .catch(error => {
            console.error('Error:', error.message);
            process.exitCode = 1;
        });
}

export {
    extractJiraKey,
    collectJsonTestTitles,
    extractSourceTestTitles,
    mapPlaywrightTests,
    mapPlaywrightStatus,
    getExecutionMap,
    updateExecutionStatus,
    uploadExecutionEvidence,
    getExecutions
};