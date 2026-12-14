import { AdvertisementCardsPage } from './advertisementCardsPage.js';

export class MainPage extends AdvertisementCardsPage {
  constructor(page) {
    super(page);

    this.searchInput = page.locator('[data-marker="search-input"]');
    this.favoritesLink = page.locator('[data-marker="favorites-link-guest"]');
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

  async search(query) {
    if (await this.searchInput.inputValue() === query) return;
    await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.request().method() === 'GET'
          && url.pathname === '/api/v1/advertisements'
          && (url.searchParams.get('search') || '') === query;
      }),
      this.searchInput.fill(query),
    ]);
  }

  async openFavorites() {
    await this.favoritesLink.click();
    await this.page.waitForURL('/favorites');
  }

  async openLogin() {
    await this.loginButton.click();
  }
  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
    await this.page.waitForURL('/my/profile');
  }
}