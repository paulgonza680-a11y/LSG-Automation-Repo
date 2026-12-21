import { expect } from '@playwright/test';
import { config } from '../utils/config.js';

export class LoginPage {
    constructor(page) {
        this.page = page;

        this.username = page.locator('#username');
        this.password = page.locator('#password');
        this.loginBtn = page.locator('#kc-login');
        // to refresh the Home page after logged in.
        this.toRefreshHomePage = page.locator('#logo');
    }

    async navigate() {
        console.log("URL:", config.urls.baseUrlHosel);
        console.log("Type:", typeof config.urls.baseUrlHosel);
        await this.page.goto(config.urls.baseUrlHosel);
    }

    async login(username, password) {
        await this.username.fill(username);
        await this.password.fill(password);
        await this.loginBtn.click();

        await this.toRefreshHomePage.click(); 
    }
}