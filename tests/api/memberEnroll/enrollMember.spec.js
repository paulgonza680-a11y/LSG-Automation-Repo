import { test, expect } from '../../../utils/apiTest.js';
import { CustomerService } from '../../../services/getCustomerAuth.js';
import { config } from '../../../utils/config.js';
import { DataGenerator, randomSpecialChar } from '../../../utils/randomPick.js';
import { AttachmentHelper } from '../../../utils/attachmentHelper.js';


test('Verify response for Valid Contract (SIGNED)', async({request})=>{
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

test('Verify Response for Valid Contract (ACTIVE)', async({request})=>{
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

test('Verify Response for Invalid Contract (PAID_OFF)', async({request})=>{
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

test('',({request}) =>{
    
})