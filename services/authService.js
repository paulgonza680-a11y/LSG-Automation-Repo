import { config } from '../utils/config.js';
import { AuthHelper } from '../utils/authHelper.js';

export class AuthService {

    static getHeaders() {

        return {
            Cookie: config.cookie,
            Authorization: config.authorization,
            'Content-Type': 'application/json',
            Accept: '*/*'
        };

    }
    //Access token 
    static async generateToken(request) {

    const headers =
        AuthHelper.getBasicAuthHeader();

    console.log("Headers:", headers);

    const response =
        await request.post(
            `${config.urls.baseUrlAccessToken}/hci/protocol/openid-connect/token`,
            {
                headers: AuthHelper.getBasicAuthHeader(),
                form: {
                    grant_type: "client_credentials"
                }
            }
        );

        // console.log("Status:", response.status());
        // console.log("Headers:", response.headers());
        // console.log(`${config.urls.baseUrlAccessToken}/hci/protocol/openid-connect/token`);
        const responseText = await response.text();
        // console.log("Response:", responseText);

        return JSON.parse(responseText);
    }
}