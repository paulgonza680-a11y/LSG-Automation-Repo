import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import test from 'node:test';
import {
    createResponseEvidence,
    redactSensitiveData
} from '../utils/responseEvidence.js';

test('redacts sensitive values while preserving useful response fields', () => {
    const response = redactSensitiveData({
        status: 'ACTIVE',
        customer: {
            id: 'customer-123',
            emailAddress: 'person@example.com'
        },
        access_token: 'secret-token',
        details: [{ contractId: 'contract-456', resultCode: 'OK' }]
    });

    assert.deepEqual(response, {
        status: 'ACTIVE',
        customer: {
            id: '[REDACTED]',
            emailAddress: '[REDACTED]'
        },
        access_token: '[REDACTED]',
        details: [{ contractId: '[REDACTED]', resultCode: 'OK' }]
    });
});

test('captures the HTTP status code and parsed response body', async () => {
    const evidence = await createResponseEvidence({
        status: () => 200,
        body: async () => Buffer.from('{"status":"ACTIVE"}')
    });

    assert.deepEqual(evidence, {
        statusCode: 200,
        body: { status: 'ACTIVE' }
    });
});
