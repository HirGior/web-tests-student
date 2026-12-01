import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
  }

  email(emailAddress) {
    return this.page.getByText(emailAddress, { exact: true });
  }
}