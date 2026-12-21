import { config } from '../utils/config.js';

export function getPaymentData() {

    return {
        channel: config.repayChannelHSL,
        amount: Math.floor(Math.random() * 999) + 1,
        paymenttype: 'Payment from client'
    };

}