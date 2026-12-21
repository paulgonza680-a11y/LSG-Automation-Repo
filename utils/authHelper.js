import { config } from './config.js';

export class AuthHelper {

  static getBasicAuthHeader() {

    const credentials = Buffer.from(`${config.uAccount.usernamecoma}:${config.uAccount.passwordcoma}`).toString('base64');
      //console.log("Check Auth Account: ", credentials)
    return {
      Authorization: `Basic ${credentials}`
    };
    
  }
}