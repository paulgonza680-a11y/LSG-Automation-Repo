import { Buffer } from 'node:buffer';
import { test as base, expect } from '@playwright/test';
import { createResponseEvidence } from './responseEvidence.js';

const REQUEST_METHODS = new Set([
    'delete',
    'fetch',
    'get',
    'head',
    'patch',
    'post',
    'put'
]);

const test = base.extend({
    request: async ({ request }, use, testInfo) => {
        let responseIndex = 0;
        const trackedRequest = new Proxy(request, {
            get(target, property) {
                const method = Reflect.get(target, property, target);
                if (!REQUEST_METHODS.has(property) || typeof method !== 'function') {
                    return method;
                }

                return async (...args) => {
                    const response = await Reflect.apply(method, target, args);
                    const evidence = await createResponseEvidence(response);
                    responseIndex += 1;
                    await testInfo.attach(`api-response-${responseIndex}.json`, {
                        body: Buffer.from(JSON.stringify(evidence, null, 2), 'utf8'),
                        contentType: 'application/json'
                    });
                    return response;
                };
            }
        });

        await use(trackedRequest);
    }
});

export { test, expect };
