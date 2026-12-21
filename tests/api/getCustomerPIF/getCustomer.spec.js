import { test, expect } from '../../../utils/apiTest.js';
import { CustomerService } from '../../../services/getCustomerAuth.js';
import { config } from '../../../utils/config.js';
import { DataGenerator, randomSpecialChar } from '../../../utils/randomPick.js';
import { AttachmentHelper } from '../../../utils/attachmentHelper.js';


test('Verify the response of Get Customer Details', async function ({ request }){
    const response = await CustomerService.getCustomer(
            request,
            config.contract.customerId[0] 
        );
        const responseToJson = await response.json();
           console.log(`
            ==================================================
            STATUS CODE : ${response.status()}

            RESPONSE BODY
            --------------------------------------------------
            ${JSON.stringify(responseToJson, null, 2)}
            ==================================================
            `);
        console.log(responseToJson);
        expect(response.status()).toBe(200);
        expect(responseToJson.externalId).toBe(Number(config.contract.customerId[0]));
        expect(responseToJson.data).not.toBeNull();
        expect(responseToJson.data.activeYn).toBe(true);
});

for(const customerIds of config.contract.customerId){
    test(`Verify customer informtion of ${customerIds}`, async({request}) =>
    {
        const response = await CustomerService.getCustomer(
            request,
            customerIds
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
        console.log("check Value: ",config.contract.customerId);
        expect(response.status()).toBe(200);
        expect(respToJson.externalId).toBe(Number(customerIds));
        expect(respToJson.data).not.toBeNull();
        expect(respToJson.data.activeYn).toBe(true);
    });
}

for (const customerID of config.contract.customerId){
    test(`Valid Customer CUID using ${customerID}`, async ({request}) => {
        const response = await CustomerService.getCustomer(request, customerID);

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
        expect(respToJson.externalId).toBe(Number(customerID));
        expect(respToJson.data).not.toBeNull();
        expect(respToJson.data.activeYn).toBe(true);
    });
}


test("Invalid Customer using PARTY_ID", async ({request}) => {
    const response = await CustomerService.getCustomer(request, config.partyId);
    
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    //console.log("Check ResponseBody: ", respToJson);
    expect(respToJson.resultCode).toBe("BUSINESS_ERROR");
    expect(respToJson.errorCode).toBe("ENTITY_NOT_FOUND_BY_EXT_ID");
});

test("Invalid CUID Format ",async ({request})=>{
    const response = await CustomerService.getCustomer(request, config.invalidFormatCUID);
    
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    //console.log("Check ResponseBody: ", respToJson);
    expect(response.status()).toBe(400);
    expect(respToJson.resultCode).toBe("INTERNAL_ERROR");
});

test("Inactive Customer", async({request})=>{
    const response = await CustomerService.getCustomer(request, config.inActiveCustomerId);
    
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    //console.log("Check StatusCode: ", response.status());
    expect(response.status()).toBe(200);
    expect(respToJson.resultCode).toBe("BUSINESS_ERROR");
    expect(respToJson.errorCode).toBe("ENTITY_NOT_FOUND_BY_EXT_ID");
    expect(respToJson.data).toBe(null);
});

test("Validate Prospect CUID",async ({request})=>{
    const response = await CustomerService.getCustomer(request, config.prospectId);
    
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    // console.log("Check ResponseBody: ", respToJson);
    // console.log("Check StatusCode: ", response.status());
    expect(response.status()).toBe(200);
    expect(respToJson.resultCode).toBe("BUSINESS_ERROR");
    expect(respToJson.errorCode).toBe("ENTITY_NOT_FOUND_BY_EXT_ID");
    expect(respToJson.data).toBe(null);
});

test("Validate Applicant CUID", async ({request})=>{
    const response = await CustomerService.getCustomer(request, config.applicantId);
    
    const respToJson = await response.json();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    //console.log("Check StatusCode: ", response.status());
    expect(response.status()).toBe(200);
    expect(respToJson.resultCode).toBe("BUSINESS_ERROR");
    expect(respToJson.errorCode).toBe("ENTITY_NOT_FOUND_BY_EXT_ID");
    expect(respToJson.data).toBe(null);
});

test("Missing Authorization Header", async({request})=>{
    const response = await CustomerService.getCustomer(request,
         config.contract.customerId[1],
         config.authorization='' 
        );
        const respToJson = await response.text();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    expect(response.status()).toBe(200);
    // console.log("Check ResponseBody: ", response);
    // console.log("Check StatusCode Missing Auth: ", response.status());
});

test("Invalid authorization header", async ({request} )=>{
    const response = await CustomerService.getCustomer(
        request,
        config.contract.customerId[2],
        config.authorization=`Basic ${DataGenerator.randomString(50)}`
    );
    const respToJson = await response.text();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    expect(response.status()).toBe(401);
    // console.log("Check ResponseBody: ", response);
    // console.log("Check StatusCode Missing Auth: ", response.status());
});

test("Validate Empty Missing ContractNumber", async({request})=>{
    const response = await CustomerService.getCustomer(
        request,
        config.contract.customerId='',
        config.authorization
    );
    const respToJson= await response.text();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    expect(response.status()).toBe(401);
    // console.log("Check ResponseBody: ", response);
    // console.log("Check StatusCode Missing Auth: ", response.status());
});

test("Invalid authorization header using Special Character", async ({request})=>{
    const response = await CustomerService.getCustomer(
        request,
        config.contract.customerId[2],
        config.authorization=`Basic ${randomSpecialChar(15)}`
    );
    const respToJson = await response.text();
    console.log(`
    ==================================================
    STATUS CODE : ${response.status()}

    RESPONSE BODY
    --------------------------------------------------
    ${JSON.stringify(respToJson, null, 2)}
    ==================================================
    `);
    expect(response.status()).toBe(401);
    // console.log("Check ResponseBody: ", response);
    // console.log("Check StatusCode Missing Auth: ", response.status());
});