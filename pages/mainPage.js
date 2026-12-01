import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);

    this.loginButton = this.page.locator(
      '[data-marker="login-button-desktop"]'
    );
    this.userMenuButton = this.page.locator(
        '[data-marker="user-menu-button"]'
    );
    this.profileLink = this.page.locator(
        '[data-marker="profile-link"]'
    );
  }

  async openLogin() {
    await this.loginButton.click();
  }
  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }
}