import { ApiClient } from '../utils/apiClient.js';
import { config } from '../utils/config.js';
import { AuthManager } from '../utils/authManager.js';

export class CustomerService {

    static async getCustomer(request, customerId) {

        console.log(`
        ==================================================
        API NAME    : Get Customer PIF
        METHOD      : GET
        CUSTOMER ID : ${customerId}
        ==================================================
        `);

        return await ApiClient.get(
            request,
            config.urls.baseUrlPIF,
            `customer/${customerId}`,
            {
                authorization: config.authorization
            }
        );
    }

    static async postCustomer(request, endpoint, payload) {

        console.log(`
        ==================================================
        API NAME    : Create Customer
        METHOD      : POST
        ENDPOINT    : ${endpoint}
        PAYLOAD
        --------------------------------------------------
        ${JSON.stringify(payload, null, 2)}
        ==================================================
        `);

        return await ApiClient.post(
            request,
            endpoint,
            payload
        );
    }

    static async getCustomerComa(request, customerId) {

        const token = await AuthManager.getToken(request);

        const endpoint =
            `${config.urls.baseUrlCOMA}/${customerId}?projection=CUSTOMER_DEFAULT`;

        console.log(`
        ==================================================
        API NAME    : Get Customer COMA
        METHOD      : GET
        ENDPOINT    : ${endpoint}
        CUSTOMER ID : ${customerId}
        ==================================================
        `);

        return await request.get(
            endpoint,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
    }

    static async getCustomerIS(
        request,
        customerId,
        authorization = null
    ) {

        const token = await AuthManager.getToken(request);

        const authHeader =
            authorization ?? `Bearer ${token}`;

        const endpoint =
            `${config.urls.baseUrlIsGetInstallSche}?contractNumber=${encodeURIComponent(customerId)}&projection=FULL`;

        console.log(`
        ==================================================
        API NAME    : Get Installment Schedule
        METHOD      : GET
        ENDPOINT    : ${endpoint}
        CONTRACT ID : ${customerId}
        ==================================================
        `);

        return await request.get(
            endpoint,
            {
                headers: {
                    Authorization: authHeader
                }
            }
        );
    }
}