const SENSITIVE_KEY_PATTERN =
    /authorization|token|secret|password|credential|email|phone|mobile|ssn|socialsecurity|birth|address|name|customer(?:id|number)|clientid|personid|accountnumber|contract(?:id|number|code)|externalid/i;

function isSensitiveKey(key, parentKey) {
    const normalizedKey = key.replace(/[_-]/g, '');
    const normalizedParentKey = parentKey.replace(/[_-]/g, '');

    return SENSITIVE_KEY_PATTERN.test(normalizedKey)
        || (normalizedKey === 'id' && /customer|client|person/i.test(normalizedParentKey));
}

function redactSensitiveData(value, parentKey = '') {
    if (Array.isArray(value)) {
        return value.map(item => redactSensitiveData(item, parentKey));
    }

    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                isSensitiveKey(key, parentKey)
                    ? '[REDACTED]'
                    : redactSensitiveData(item, key)
            ])
        );
    }

    return value;
}

function parseResponseBody(body) {
    const text = body.toString('utf8');

    try {
        return JSON.parse(text);
    } catch (error) {
        if (!(error instanceof SyntaxError)) {
            throw error;
        }
        return text;
    }
}

async function createResponseEvidence(response) {
    const responseBody = await response.body();
    return {
        statusCode: response.status(),
        body: redactSensitiveData(parseResponseBody(responseBody))
    };
}

export {
    createResponseEvidence,
    redactSensitiveData
};
