import { test } from '@playwright/test';
import { config } from '../../utils/config.js'
import { LoginPage } from '../../pages/LoginPage.js';
import { DashBoard } from '../../pages/dashBoard.js';
import { CommonAction } from '../../pages/CommonAction.js';
import { paymentValidation } from '../../test-data/testData.js';
import { generateAmount } from '../../utils/randomPick.js';

async function openApplication(page) {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(
        config.uAccount.usernamehosel,
        config.uAccount.passwordhosel
    );

    return loginPage;
}

async function verifyPaymentInKafka(page, paymentData) {
    const kafkaPage = new CommonAction(page);

    await kafkaPage.openKafka();
    await kafkaPage.loginKafka(
        config.uAccount.usernameKafka,
        config.uAccount.passwordKafka
    );
    await kafkaPage.serchContactId();
    await kafkaPage.verifyContractStatus(paymentData);
}

for (const repayChannel of config.repayChannelHSL) {
    test(`Verify response for Active + Paired PFC Payment using ${repayChannel}`, async ({ page }) => {
        const dashboardPage = new DashBoard(page);

        const paymentData = {
            channel: repayChannel,
            amount: generateAmount(),
            paymenttype: 'PFC',
            contractId: config.contract.contractIdActive,
            validation: paymentValidation.PFC_ACTIVE
        };

        await openApplication(page);
        await dashboardPage.fillUpIncoPayments(paymentData);
        await verifyPaymentInKafka(page, paymentData);
    });
}

for (const repayChannel of config.repayChannelHSL) {
    test(`Verify response for Active + Unpaired PFC Payment using ${repayChannel}`, async ({ page }) => {
        const dashboardPage = new DashBoard(page);
        const paymentData = {
            channel: repayChannel,
            amount: generateAmount(),
            paymenttype: 'PFC',
            contractId: config.contract.pfc_unpaired,
            validation: paymentValidation.PFC_UNPAIRED
        };

        await openApplication(page);
        await dashboardPage.fillUpIncoPayments(paymentData);
        await verifyPaymentInKafka(page, paymentData);
    });
}

test('Verify response for Cancelled + Paired PFC Payment', async ({ page }) => {
    const dashboardPage = new DashBoard(page);
    const paymentData = {
        channel: 'BDO',
        amount: generateAmount(),
        paymenttype: 'PFC',
        contractId: config.contract.pfc_cancelled,
        validation: paymentValidation.PFC_CANCELLEDPAIR,
        transaction: paymentValidation.PFC_CANCELLED_PAIR
    };

    await openApplication(page);
    await dashboardPage.fillUpIncoPaymentsCancelled(paymentData);
    await verifyPaymentInKafka(page, paymentData);
});

test('Verify response for Cancelled + Unpaired PFC Payment', async ({ page }) => {
    const dashboardPage = new DashBoard(page);
    const paymentData = {
        channel: 'BDO',
        amount: generateAmount(),
        paymenttype: 'PFC',
        contractId: '',
        validation: paymentValidation.PFC_CANCELLEDUNPAIR,
        transaction: paymentValidation.PFC_CANCELLED_UNP
    };

    await openApplication(page);
    await dashboardPage.fillUpIncoPaymentsCancelled(paymentData);
    await verifyPaymentInKafka(page, paymentData);
});