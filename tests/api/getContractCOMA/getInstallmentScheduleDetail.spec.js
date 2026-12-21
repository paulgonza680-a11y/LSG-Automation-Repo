import { test, expect } from '../../../utils/apiTest.js';
import { CustomerService } from '../../../services/getCustomerAuth.js';
import { config } from '../../../utils/config.js';
import { DataGenerator, generateRandomAlphabetic, randomInvalidToken,randomSpecialChar } from '../../../utils/randomPick.js';
import { AttachmentHelper } from '../../../utils/attachmentHelper.js';

test("[smoke] Verify response for Retrieve Installment Schedule for Valid CEL Contract", async({request})=>{
    const response = await CustomerService.getCustomerIS(request, config.contract.contractCode);
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        console.log("check Contract Code: ", respToJson.contractCode);
        expect(response.status()).toBe(200);
        expect(respToJson).not.toBeNull();
        expect(respToJson.contractCode).toBe(config.contract.contractCode);
        expect(respToJson.contractStatus).toBe('A');
        expect(respToJson.clientName).not.toBeNull();
        console.log("Check Value: ", config.contract.contractCode)
});

test("[smoke] Verify response for Retrieve Installment Schedule for Valid SAI Contract",async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, config.contract.contractCode);
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        console.log("check Contract Code: ", respToJson.contractCode);
        expect(response.status()).toBe(200);
        expect(respToJson).not.toBeNull();
        expect(respToJson.contractCode).toBe(config.contract.contractCode);
        expect(respToJson.contractStatus).toBe('A');
        expect(respToJson.clientName).not.toBeNull();
        console.log("Check Value: ", respToJson.contractCode)
});

test("[smoke] Verify response for REL Contract Number", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, config.contract.contractNumRel);
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        console.log(respToJson);
        expect(response.status()).toBe(404);
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
        console.log("Response Body: ", response.json());
});

test("[smoke] Verify response for invalid Contract Number", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, config.contract.contractCode_Inv);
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
        console.log(respToJson);
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
        console.log("Response Body: ", response.json());
});

test("[smoke] Verify response for Empty Contract Number", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, 
        config.contract.contractCode_Inv=''
    );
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
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
        console.log("Response Body: ", response.json());
});

test("[smoke] Verify response for Missing contractNumber Parameter", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request,`""=${config.contract.contractCode}`);
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        console.log(response.text());
        expect(response.status()).toBe(404);
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
});

test("[smoke] Verify response for Special Characters in Contract Number", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, randomSpecialChar(10));
    console.log(response.text());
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
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
});

test("[smoke] Verify response for Alphabetic Contract Number", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, 
        config.contract.contractCode_Inv=generateRandomAlphabetic(10)
    );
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
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
});

test("[smoke] Verify response for SQL Injection Attempt", async ({request})=>{
    const response = await CustomerService.getCustomerIS(request, 
        config.contract.contractCode_Inv="' OR '1'='1"
    );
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
        expect(respToJson.errors[0].code).toBe("PROCESSING_FAILED");
        expect(respToJson.errors[0].message).not.toBeNull();
});

test("[smoke] Verify response for Invalid Access Token", async ({request} )=>{
    const response = await CustomerService.getCustomerIS(request, config.contract.contractCode, `Bearer ${randomInvalidToken(20)}`);
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
        expect(response.status()).toBe(401);
        expect(respToJson.error).toBe("invalid_token");
        expect(respToJson.error).not.toBeNull();
});