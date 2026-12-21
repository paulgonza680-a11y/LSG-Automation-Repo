import { expect } from '@playwright/test';
import { config } from '../utils/config.js';

export class DashBoard {
    constructor(page) {
        this.page = page;

        this.toRefreshHomePage = page.locator('#logo');
        this.paymentsTab = page.getByRole('heading',{name:'Payments'});
        this.createIncomingPayment = page.getByRole('link', {name: 'Create incoming payment'});
        this.verifyIncoPaymentTab = page.getByRole('heading', {name: 'Create incoming payment'});
        this.repaymentChannel = page.locator('#ide'); 
        this.amountToPay = page.locator('[name="formContent:amount:value"]');
        this.depositDateCalendar = page.getByRole('listitem').filter({ hasText: 'Deposit date: Previous Month' }).locator('img');
        this.paymentClient = page.locator('[data-better-uid="payment-type"]');
        this.createIncPayment = page.locator('[data-better-uid="button-panel:ok"]');
        this.contractNumber = page.locator('[data-better-uid="provided-contract-number"]');
        this.deCouplePayment = page.getByRole('link', {name: 'Decouple payment'});
        this.confirmDeCoupled = page.locator('[data-uid="modal:yes"]');
        this.cancelIncomPay = page.getByRole('link', {name: 'Cancel incoming payment'});
        this.loadingSpinner = page.locator('#veil');
        this.pairedContractNumber = this.page.locator('li').filter({has: this.page.locator('span.title', {hasText: 'Paired contract number :'})}).locator('span.text-value');
        this.errorMessage = page.locator('[data-uid="errors:feedback"]').locator('li.feedbackPanelERROR').locator('[data-uid="errors:feedbackul:0:message"]');
    }

    async fillUpIncoPayments(data) {
        console.log(`check value: ${data.paymentType}`);
        await expect(this.paymentsTab).toBeVisible({timeout: 15000});
        await this.createIncomingPayment.click();
        await expect(this.verifyIncoPaymentTab).toBeVisible({ timeout: 15000 });
        await this.selectRepaymentChannel(data.channel);
        console.log(data.amount);
        await this.selectTodayDate();
        await this.contractNumber.fill(String(data.contractId));
        await this.amountToPay.click();
        await this.amountToPay.type(String(data.amount));
        await this.selectPaymentType(data.paymenttype);
        await this.createIncPayment.click();
        await this.page.locator('#veil').waitFor({ state: 'hidden', timeout: 60000 });
        //await this.context.waitForTimeout(5000);
    }

    async fillUpIncoPaymentsCancelled(data){
        console.log(`check value: ${data.paymentType}`);
        await expect(this.paymentsTab).toBeVisible({timeout: 15000});
        await this.createIncomingPayment.click();
        await expect(this.verifyIncoPaymentTab).toBeVisible({ timeout: 15000 });
        await this.selectRepaymentChannel(data.channel);
        console.log(data.amount);
        await this.selectTodayDate();
        await this.contractNumber.fill(String(data.contractId));
        await this.amountToPay.click();
        await this.amountToPay.type(String(data.amount));
        await this.selectPaymentType(data.paymenttype);
        await this.createIncPayment.click();
        await this.page.locator('#veil').waitFor({ state: 'hidden', timeout: 60000 });
        await this.pfcCancelledUnpPair(data.transaction);
    }

    async pfcCancelledUnpPair(data) {
        const transaction = data?.transaction ?? data?.transation;

        console.log('Check Value:', transaction);

        switch (transaction) {
            case 'CanPair':
                console.log('Executing Cancelled + Paired');
                await this.deCouplePayment.click();
                await this.confirmDeCoupled.click();
                break;

            case 'CanUnp':
                console.log('Executing Cancelled + Unpaired');
                await this.cancelIncomPay.click();
                await this.confirmDeCoupled.click();
                break;

            default:
                throw new Error(
                    `Invalid transaction type received: ${JSON.stringify(data)}`
                );
        }
    }

    async selectRepaymentChannel(channel) {
        console.log('Channel: ',channel);
        await this.repaymentChannel.selectOption({label: channel});
        await expect(this.repaymentChannel).toHaveValue(await this.repaymentChannel.inputValue());
    }

    async selectTodayDate() {
        await this.depositDateCalendar.click();
        await this.page.locator('table.yui-calendar').last().locator('td.today.selectable').click();
    }

    async selectPaymentType(paymentType) {
        console.log('Check PaymentType :', paymentType);
        console.log('Before:',await this.paymentClient.inputValue());
        await this.paymentClient.selectOption({value: paymentType});
        console.log('After:',await this.paymentClient.inputValue());
        const selected = await this.paymentClient.locator('option:checked').textContent();
        console.log('Selected:', selected);
    }

    async validateErrorResponse(){
        const errorMessage = this.page.locator('[data-better-uid="errors:feedbackul:message"]');
        await expect(errorMessage).toBeVisible();
        const actualError = await errorMessage.textContent();
        console.log(`Error Message: ${actualError}`);
    }
}