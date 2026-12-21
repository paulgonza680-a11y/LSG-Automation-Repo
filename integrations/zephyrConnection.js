import 'dotenv/config';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

const BASE_URL = 'https://prod-api.zephyr4jiracloud.com/connect';

const ACCESS_KEY = process.env.ZEPHYR_ACCESS_KEY;
const SECRET_KEY = process.env.ZEPHYR_SECRET_KEY;
const ACCOUNT_ID = process.env.ZEPHYR_ACCOUNT_ID;

const PROJECT_ID = process.env.ZEPHYR_PROJECT_ID;
const VERSION_ID = process.env.ZEPHYR_VERSION_ID;

const CYCLE_NAME = process.env.ZEPHYR_CYCLE_NAME;
const FOLDER_NAME = process.env.ZEPHYR_FOLDER_NAME;


// Generate JWT for each API request
function generateJWT(method, path, params = {}) {

    const queryString = Object.entries(params)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        )
        .join('&');

    const canonicalRequest = [
        method.toUpperCase(),
        path,
        queryString
    ].join('&');

    const qsh = crypto
        .createHash('sha256')
        .update(canonicalRequest)
        .digest('hex');

    const now = Math.floor(Date.now() / 1000);

    const payload = {
        sub: ACCOUNT_ID,
        qsh,
        iss: ACCESS_KEY,
        iat: now,
        exp: now + 300
    };

    return jwt.sign(payload, SECRET_KEY, {
        algorithm: 'HS256'
    });
}


async function zephyrRequest(method, path, params = {}, body, isFormData = false) {
    const token = generateJWT(method, path, params);

    const url = new URL(`${BASE_URL}${path}`);

    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    const response = await fetch(url, {
        method,
        headers: {
            Authorization: `JWT ${token}`,
            zapiAccessKey: ACCESS_KEY,
            Accept: 'application/json',
            ...(body === undefined || isFormData
                ? {}
                : { 'Content-Type': 'application/json' })
        },
        ...(body === undefined
            ? {}
            : { body: isFormData ? body : JSON.stringify(body) }),
        signal: AbortSignal.timeout(isFormData ? 60000 : 15000)
    });

    const responseText = await response.text();

    if (!response.ok) {
        throw new Error(
            `Zephyr API failed (${response.status}): ${responseText.slice(0, 500)}`
        );
    }

    if (!responseText) {
        return null;
    }

    const contentType = response.headers?.get('content-type') ?? '';
    if (method === 'GET' || contentType.includes('application/json')) {
        return JSON.parse(responseText);
    }

    return responseText;
}

async function zephyrGet(path, params = {}) {
    return zephyrRequest('GET', path, params);
}

async function zephyrPut(path, params = {}, body) {
    return zephyrRequest('PUT', path, params, body);
}

async function zephyrPostForm(path, params = {}, formData) {
    return zephyrRequest('POST', path, params, formData, true);
}

function extractFolderList(value) {
    if (Array.isArray(value)) {
        return value.flatMap(extractFolderList);
    }

    if (!value || typeof value !== 'object') {
        return [];
    }

    if (typeof value.name === 'string' && typeof value.id === 'string') {
        return [value];
    }

    return Object.values(value).flatMap(extractFolderList);
}


// Dynamically find the target cycle and folder
async function resolveZephyrTarget() {

    const required = {
        ZEPHYR_ACCESS_KEY: ACCESS_KEY,
        ZEPHYR_SECRET_KEY: SECRET_KEY,
        ZEPHYR_ACCOUNT_ID: ACCOUNT_ID,
        ZEPHYR_PROJECT_ID: PROJECT_ID,
        ZEPHYR_VERSION_ID: VERSION_ID,
        ZEPHYR_CYCLE_NAME: CYCLE_NAME,
        ZEPHYR_FOLDER_NAME: FOLDER_NAME
    };

    const missing = Object.entries(required)
        .filter(([, value]) => !value?.trim())
        .map(([key]) => key);

    if (missing.length) {
        throw new Error(`Missing variables: ${missing.join(', ')}`);
    }

    console.log('Connecting to Zephyr Squad...');

    // STEP 1: Retrieve cycles
    const cycles = await zephyrGet(
        '/public/rest/api/1.0/cycles/search',
        {
            projectId: PROJECT_ID,
            versionId: VERSION_ID
        }
    );

    if (!Array.isArray(cycles)) {
        throw new Error('Unexpected Zephyr cycle response format');
    }

    // STEP 2: Find exact cycle name
    const matchingCycles = cycles.filter(
        cycle => cycle.name === CYCLE_NAME
    );

    if (matchingCycles.length !== 1) {
        throw new Error(
            `Expected one cycle named "${CYCLE_NAME}", found ${matchingCycles.length}`
        );
    }

    const targetCycle = matchingCycles[0];

    console.log(`Cycle found: ${targetCycle.name}`);
    console.log(`Cycle ID: ${targetCycle.id}`);

    // STEP 3: Retrieve cycle details
    const cycleDetails = await zephyrGet(
        `/public/rest/api/1.0/cycle/${targetCycle.id}`,
        {
            projectId: PROJECT_ID,
            versionId: VERSION_ID
        }
    );

    // STEP 4: Resolve folder
    const folderList = extractFolderList(cycleDetails.folders);

    const matchingFolders = folderList.filter(
        folder => folder?.name === FOLDER_NAME
    );

    if (matchingFolders.length !== 1) {
        throw new Error(
            `Expected one folder named "${FOLDER_NAME}", found ${matchingFolders.length}`
        );
    }

    const targetFolder = matchingFolders[0];

    if (targetFolder.cycleId !== targetCycle.id) {
        throw new Error('Folder does not belong to the selected cycle');
    }

    console.log(`Folder found: ${targetFolder.name}`);
    console.log(`Folder ID: ${targetFolder.id}`);

    return {
        projectId: PROJECT_ID,
        versionId: VERSION_ID,
        cycleId: targetCycle.id,
        folderId: targetFolder.id
    };
}


// Run only when executed directly
const isDirectExecution =
    process.argv[1] &&
    import.meta.url === new URL(
        `file:///${process.argv[1].replace(/\\/g, '/')}`
    ).href;

if (isDirectExecution) {
    resolveZephyrTarget()
        .then(target => {
            console.log('\nZephyr target resolved successfully!');
            console.table(target);
        })
        .catch(error => {
            console.error('Error:', error.message);
            process.exitCode = 1;
        });
}

export {
    generateJWT,
    zephyrGet,
    zephyrPut,
    zephyrPostForm,
    extractFolderList,
    resolveZephyrTarget
};