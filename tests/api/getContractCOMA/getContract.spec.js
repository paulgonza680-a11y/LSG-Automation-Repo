import { test, expect } from '../../../utils/apiTest.js';
import { CustomerService } from '../../../services/getCustomerAuth.js';
import { config } from '../../../utils/config.js';
import { DataGenerator, randomSpecialChar } from '../../../utils/randomPick.js';
import { AttachmentHelper } from '../../../utils/attachmentHelper.js';

test("LSG-60: Verify response for Valid Contract (SIGNED)", async({request})=>{
    const response = await CustomerService.getCustomerComa(request, config.contract.contractIdSigned)
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    expect(response.status()).toBe(200);
    expect(respToJson.status).toBe('SIGNED');
    expect(respToJson.customer.id).not.toBeNull();
    console.log('Customer ID: ', respToJson.customer.id);
});

test(`LSG-61: Verify response for Valid Contract (ACTIVE)`, async ({request})=>{
    const response = await CustomerService.getCustomerComa(request, config.contract.contractIdActive)
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        expect(response.status()).toBe(200);
        expect(respToJson.status).toBe('ACTIVE');
        expect(respToJson.customer.id).not.toBeNull();
        console.log('Customer ID: ', respToJson.customer.id);
});


test(`LSG-62: Verify response for Invalid Contract (PAID_OFF)`, async ({request})=>{
    const response = await CustomerService.getCustomerComa(request, config.contract.contractIdPaid_off)
    const respToJson = await response.json();
        console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        expect(response.status()).toBe(200);
        expect(respToJson.status).toBe('PAID_OFF');
        expect(respToJson.customer.id).not.toBeNull();
        console.log('Customer ID: ', respToJson.customer.id);
});

test('LSG-63: Verify response for Invalid Contract (WRITTEN_OFF)', async ({request})=>{
    const response = await CustomerService.getCustomerComa(request, config.contract.contractIdWritten_off)
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        expect(response.status()).toBe(200);
        expect(respToJson.status).toBe('WRITTEN_OFF');
        expect(respToJson.customer.id).not.toBeNull();
        console.log('Customer ID: ', respToJson.customer.id);
});

test("LSG-64: Verify response for Contract Not Found", async ({request})=>{
    const randomNum = DataGenerator.randomNumber(10);
    console.log("Check random Number: ", randomNum);
    const response = await CustomerService.getCustomerComa(request, randomNum)
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        expect(response.status()).toBe(404);
        expect(respToJson.errorCode).toBe('CONTRACT_NOT_FOUND');
        expect(respToJson.errorMessage).toBe(`No contract found for ${randomNum}`);
        console.log('Customer ID: ', respToJson.errorMessage);
});

test("LSG-65: Verify response for Invalid Contract Number Format", async ({request})=>{
    const response = await CustomerService.getCustomerComa(request, config.invalidFormatCUID)
    const respToJson = await response.json();
    console.log(`
        ==================================================
        STATUS CODE : ${response.status()}
        RESPONSE BODY: 
        --------------------------------------------------
        ${JSON.stringify(respToJson, null, 2)}
        ==================================================
        `);
        expect(response.status()).toBe(404);
        expect(respToJson.errorCode).toBe('CONTRACT_NOT_FOUND');
        expect(respToJson.errorMessage).toBe(`No contract found for ${config.invalidFormatCUID}`);
        console.log('Customer ID: ', respToJson.errorMessage);
});