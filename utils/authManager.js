import { AuthService } from "../services/authService.js";

export class AuthManager {
    static accessToken = null;
    static expiryTime = null;

    static async getToken(request) {
        const now = Date.now();

        if (
            this.accessToken &&
            this.expiryTime &&
            now < this.expiryTime
        ) {
            //console.log("Using cached token");
            return this.accessToken;
        }

        //console.log("Generating new token");

        const tokenResponse = await AuthService.generateToken(request);
        if (!tokenResponse.access_token) {
            throw new Error(
                `Token generation failed: ${JSON.stringify(tokenResponse)}`
            );
        }
        this.accessToken = tokenResponse.access_token;

        // expires_in usually in seconds
        this.expiryTime = now + ((tokenResponse.expires_in - 60) * 1000);

        return this.accessToken;
    }
}