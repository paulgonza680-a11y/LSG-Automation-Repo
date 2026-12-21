import { AuthService } from '../services/authService.js';
import { config } from './config.js';

export class ApiClient {

    static async get(request, baseUrl, endpoint, headers = AuthService.getHeaders()) {
        const fullUrl = `${baseUrl}/${endpoint}`;
        //console.log('Headers:', headers);
        return await request.get(fullUrl, 
                {
                    headers: AuthService.getHeaders()
                }
            );
    }

    static async post(request, endpoint) {
        const fullUrl = `${config.urls.baseUrlAccessToken}/${endpoint}`;
        
        return await request.post(fullUrl);
    }

    static async put(request, endpoint, payload) {

        return await request.put(endpoint, {
            headers: AuthService.getHeaders(),
            data: payload
        });

    }

    static async delete(request, endpoint) {

        return await request.delete(endpoint, {
            headers: AuthService.getHeaders()
        });

    }

}
