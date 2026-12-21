import { expect } from '@playwright/test';
import { config } from '../utils/config.js';


export class CommonAction {
    constructor(page) {
        this.page = page;

        this.usernameKafka = page.getByRole('textbox',{name: 'username'});
        this.passwordKafka = page.getByRole('textbox',{name: 'password'});
        this.loginBtnKafka = page.getByRole('button',{value:'Login'});
        this.searchPaymentData = page.getByPlaceholder('Search');
        this.searchPaymentBtn = page.locator('button[type="submit"]');
        this.topicDetails = page.locator('a[title="Details"][href*="pay.repayment-data.v2/data"]');
        this.sortDropdown = page.getByRole('button', {name: 'Sort: (Oldest)'});
        this.drpDownOldNew = page.getByRole('button', {name: 'Newest'});
        this.eventPayload = page.locator('pre.khq-data-highlight code');
        this.eventPayloadtwo = page.locator('div.collapsed-extra-row code');
        this.searchButton = page.getByRole('button', {name: /Search:/});
        this.valueInput = page.locator('.search-input-fields').locator('input[name="value_text"]');
        this.searchContractBtn = page.locator('button:has(i.fa-search)');
    }

    async openKafka(){
        try {
            await this.page.waitForTimeout(5000); 
            console.log('Navigating to Kafka');
            await this.page.goto(
                config.urls.baseUrlKafka,
                {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                }
            );
        } catch(error){
            console.log('Unable to open Kafka');
            throw error;
        }
    }

    async closePage() {
        await this.page.close();
    }

    async loginKafka(usernamek, passwordk){
        await this.usernameKafka.fill(usernamek);
        await this.passwordKafka.fill(passwordk);
        await this.loginBtnKafka.click();
    }

    async serchContactId(){
        await this.page.waitForTimeout(3000);
        await this.searchPaymentData.type('pay.repayment-data.v2');
        await this.searchPaymentBtn.click();
        //await this.page.waitForTimeout(5000);
        await this.topicDetails.click();
        await this.sortDropdown.click();
        await this.drpDownOldNew.click();
        await this.page.waitForTimeout(3000);
        // await this.searchButton.click();
        // await expect(this.valueInput).toBeVisible({timeout: 30000});
        // await this.valueInput.type(config.contract.contractIdActive);
        // await this.searchContractBtn.click();
        // await this.searchButton.click();
        // await this.page.waitForTimeout(5000);
    }

async verifyContractStatus(paymentData) {
        const rows = this.page.locator('tr.reduce');

        console.log('Expected Amount:', paymentData.amount);
        console.log('Total Rows:', await rows.count());
        const matchedEvents = [];
         for (let i = 0; i < await rows.count(); i++) {
            try{
                const payload = await rows
                .nth(i)
                .locator('xpath=./following-sibling::tr[1]//code')
                .textContent();
            
                const data = JSON.parse(payload);
                //console.log(`Count Data: ${Number(data.amount)}`);
                
                if(Number(data.amount) === Number(paymentData.amount)){
                    matchedEvents.push(data);
                    console.log('Matched event count:', matchedEvents.length);
                    console.log(`========== MATCHED ROW ${i} ==========`);
                    console.log('Contract:', data.providedContractNumber);
                    console.log('Amount:', data.amount);
                    console.log('Status:', data.pairingStatus);
                    console.log('Payment Type:', data.paymentType);
                }
            }
            catch(error)
            {
                console.log(`Failed on row ${i}: ${error.message}`);
            }
        }
        console.log('Matched Events:', matchedEvents);
        expect(matchedEvents.length).toBeGreaterThanOrEqual(2);
        const [firstEvent, secondEvent] = matchedEvents;
        console.log('========== PAYLOAD 1 ==========');
        console.log(JSON.stringify(firstEvent, null, 2));
        console.log('========== PAYLOAD 2 ==========');
        console.log(JSON.stringify(secondEvent, null, 2));

        // Common validation
        if(String(firstEvent.providedContractNumber) === String(paymentData.contractId) && String(secondEvent.providedContractNumber) === String(paymentData.contractId))
        {
            expect(Number(firstEvent.amount)).toBe(Number(paymentData.amount));
            expect(Number(secondEvent.amount)).toBe(Number(paymentData.amount));
            expect(String(firstEvent.providedContractNumber)).toBe(String(paymentData.contractId));
            expect(String(secondEvent.providedContractNumber)).toBe(String(paymentData.contractId));
        }
        else
        {
            expect(Number(firstEvent.amount)).toBe(Number(paymentData.amount));
            expect(Number(secondEvent.amount)).toBe(Number(paymentData.amount));
        }

        // Payment Type Validation
        console.log('Check Value : ',matchedEvents);
        await this.verifyPaymentEvent(matchedEvents,paymentData.validation);
    }
    
    async verifyPaymentEvent(matchedEvents, validation) {
        console.log(`Running ${validation.paymentType} Validation`);
        expect(matchedEvents.every(
                event => event.paymentType === validation.paymentType)).toBeTruthy();
        for (const expectedEvent of validation.expectedEvents) {

            console.log(`Checking Status=${expectedEvent.status} PairingStatus=${expectedEvent.pairingStatus}`);

            expect(
                matchedEvents.some(
                    event =>
                        event.status === expectedEvent.status &&
                        event.pairingStatus === expectedEvent.pairingStatus
                )
            ).toBeTruthy();
        }
        console.log('Validation Passed');
    }
}