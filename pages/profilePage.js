import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
    this.myAdvertisements = page.locator('[data-marker="my-ads-page"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }

  advertisementTitle(title) {
    return this.myAdvertisements.getByText(title, { exact: true });
  }

  email(emailAddress) {
    return this.page.getByText(emailAddress, { exact: true });
  }
}