import { AdvertisementCardsPage } from './advertisementCardsPage.js';

export class FavoritesPage extends AdvertisementCardsPage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
  }

  async open() {
    await super.open('/favorites');
  }

  async search(query) {
    await this.searchInput.fill(query);
  }
}
