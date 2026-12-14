import { BasePage } from './basePage.js';

export class AdvertisementCardsPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  cardById(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) });
  }

  cardByTitle(title) {
    return this.cards.filter({
      has: this.page.getByRole('heading', { name: title, exact: true }),
    });
  }

  titleOf(card) {
    return card.locator('[data-marker="ad-card-title"]');
  }

  favoriteButton(card) {
    return card.locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite(card) {
    await this.favoriteButton(card).click();
  }

  async openCard(card) {
    await this.titleOf(card).click();
  }
}
