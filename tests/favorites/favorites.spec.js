import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('Первое открытие избранного показывает пустой список', async ({ page }) => {
  // Arrange
  const favorites = new FavoritesPage(page);

  // Act
  await favorites.open();

  // Assert
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards, 'У нового гостя должно быть ноль карточек').toHaveCount(0);
});

test('Сердечко в каталоге добавляет нужное объявление в избранное', async ({ page, advertisements }) => {
  // Arrange
  const ad = await advertisements.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  // Act
  await main.open();
  await main.search(ad.title);
  const card = main.cardById(ad.id);
  await main.toggleFavorite(card);
  // Assert
  await expect(main.favoriteButton(card), 'Сердечко в каталоге должно быть выбрано').toHaveAttribute('aria-pressed', 'true');
  // Act
  await main.openFavorites();
  const saved = favorites.cardById(ad.id);
  // Assert
  await expect(saved, 'В избранном должен быть тот же ID').toBeVisible();
  await expect(favorites.titleOf(saved), 'Название добавленной карточки должно совпадать').toHaveText(ad.title);
  await expect(favorites.favoriteButton(saved)).toHaveAttribute('aria-pressed', 'true');
});

test('Избранное сохраняется после обновления страницы', async ({ page, advertisements }) => {
  // Arrange
  const ad = await advertisements.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  // Act
  await main.open();
  await main.search(ad.title);
  await main.toggleFavorite(main.cardById(ad.id));
  await expect(main.favoriteButton(main.cardById(ad.id))).toHaveAttribute('aria-pressed', 'true');
  // Act
  await main.openFavorites();
  await expect(favorites.cardById(ad.id)).toBeVisible();
  await expect(favorites.favoriteButton(favorites.cardById(ad.id))).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/\/favorites$/);
  await expect(favorites.heading).toBeVisible();
  // Act
  await page.reload();

  // Assert
  await expect(page).toHaveURL(/\/favorites$/);
  await expect(favorites.heading).toBeVisible();
  const saved = favorites.cardById(ad.id);
  // Assert
  await expect(saved, 'После обновления должен сохраниться ID объявления').toBeVisible();
  await expect(favorites.titleOf(saved)).toHaveText(ad.title);
  await expect(favorites.favoriteButton(saved), 'После обновления сердечко должно остаться выбранным').toHaveAttribute('aria-pressed', 'true');
});

test('Удаление из избранного снимает сердечко в каталоге', async ({ page, advertisements }) => {
  // Arrange
  const ad = await advertisements.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  // Act
  await main.open();
  await main.search(ad.title);
  await main.toggleFavorite(main.cardById(ad.id));
  await expect(main.favoriteButton(main.cardById(ad.id))).toHaveAttribute('aria-pressed', 'true');
  // Act
  await main.openFavorites();
  // Act
  await favorites.toggleFavorite(favorites.cardById(ad.id));
  // Assert
  await expect(favorites.cardById(ad.id), 'Удалённая карточка должна исчезнуть').toHaveCount(0);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  // Act
  await main.open();
  await main.search(ad.title);
  // Assert
  await expect(main.favoriteButton(main.cardById(ad.id)), 'В каталоге сердечко должно быть снято').toHaveAttribute('aria-pressed', 'false');
});

test('Поиск без совпадений сохраняет оба объявления в избранном', async ({ page, advertisements }) => {
  // Arrange
  const ads = [await advertisements.create(), await advertisements.create()];
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  // Act
  await main.open();
  for (const ad of ads) {
    await main.search(ad.title);
    const card = main.cardById(ad.id);
    await main.toggleFavorite(card);
    await expect(main.favoriteButton(card)).toHaveAttribute('aria-pressed', 'true');
  }
  // Act
  await main.openFavorites();
  await expect(favorites.cards, 'Перед поиском должно быть две карточки').toHaveCount(2);
  // Act
  await favorites.search(`НетСовпадений${randomUUID()}`);
  // Assert
  await expect(favorites.cards, 'Для отсутствующего слова должно быть ноль карточек').toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  // Act
  await favorites.search('');
  // Assert
  await expect(favorites.cards, 'После очистки поиска должны вернуться обе карточки').toHaveCount(2);
  for (const ad of ads) {
    const saved = favorites.cardById(ad.id);
    // Assert
    await expect(saved, `Должно сохраниться объявление ${ad.id}`).toBeVisible();
    await expect(favorites.titleOf(saved)).toHaveText(ad.title);
    await expect(favorites.favoriteButton(saved), `Сердечко ${ad.id} должно остаться выбранным`).toHaveAttribute('aria-pressed', 'true');
  }
});
