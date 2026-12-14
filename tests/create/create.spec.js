import { randomUUID } from 'node:crypto';
import { photoPath } from '../../helpers/advertisements.js';
import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';



test('Публикация объявления отображается в профиле, поиске и карточке', async ({
  authedPage, advertisements, creationRequests,
}) => {
  // Arrange
  const form = new CreateAdvertisementPage(authedPage);
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const details = new AdvertisementPage(authedPage);
  const data = {
    title: `Лампа UI ${randomUUID()}`,
    description: 'Настольная лампа с тремя режимами освещения.',
    price: 1234,
    quantity: 3,
    photoPath,
  };

  // Act
  await form.open();
  await form.fillForm(data);
  const responsePromise = authedPage.waitForResponse(response =>
    response.request().method() === 'POST'
    && new URL(response.url()).pathname === '/api/v1/advertisement'
  );
  await form.submit();
  const response = await responsePromise;
  if (!response.ok()) {
    throw new Error(`Ошибка публикации: HTTP ${response.status()}. Ответ сервера: ${await response.text()}`);
  }
  const ad = advertisements.rememberCreated(await response.json());
  // Assert

  expect(creationRequests, 'Должен отправиться один запрос публикации').toHaveLength(1);
  await expect(form.form, 'После публикации форма должна закрыться').toBeHidden();

  // Act
  await main.openProfile();
  await profile.openMyAdvertisements();
  // Assert
  await expect(profile.advertisementTitle(data.title), 'В моих объявлениях должно быть точное название').toBeVisible();

  // Act
  await main.open();
  await main.search(data.title);
  const card = main.cardByTitle(data.title);
  // Assert
  await expect(card, 'По полному названию должна найтись одна карточка').toHaveCount(1);
  await expect(main.cardById(ad.id), 'В поиске должен быть ID опубликованного объявления').toBeVisible();
  // Act
  await main.openCard(card);
  // Assert
  await expect(details.title, 'Название в карточке должно совпадать с введённым').toHaveText(data.title);
  await expect(details.description, 'Описание должно совпадать с введённым').toHaveText(data.description);
  await expect(details.price, 'Цена должна составлять 1 234 ₽').toHaveText(/^1\s*234\s*₽$/);
  await expect(details.quantity, 'В наличии должно быть 3 штуки').toHaveText('В наличии 3 шт.');
  const photo = details.photo(data.title);
  await expect(photo, 'В карточке должна быть фотография объявления').toBeVisible();
  await expect(photo, 'Фотография должна успешно загрузиться').toHaveJSProperty('complete', true);
  await expect.poll(() => photo.evaluate(image => image.naturalWidth), {
    message: 'Загруженная фотография должна иметь ненулевую ширину',
  }).toBeGreaterThan(0);
});

test('Пустая форма показывает три обязательные ошибки', async ({ authedPage, creationRequests }) => {
  // Arrange
  const form = new CreateAdvertisementPage(authedPage);
  // Act
  await form.open();
  await form.submit();
  // Assert
  await expect(form.form, 'Пустая форма должна оставаться открытой').toBeVisible();
  await expect(form.titleError).toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toBeVisible();
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toBeVisible();
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  expect(creationRequests, 'Пустая форма должна блокировать создание').toHaveLength(0);
});

for (const scenario of [
  { name: 'Цена выше миллиона блокирует публикацию', price: 1000001, quantity: 2,
    error: 'priceError', message: 'Цена не должна превышать 1 000 000 ₽' },
  { name: 'Количество 101 блокирует публикацию', price: 1234, quantity: 101,
    error: 'quantityError', message: 'Количество не должно превышать 100' },
]) {
  test(scenario.name, async ({ authedPage, creationRequests }) => {
    // Arrange
    const form = new CreateAdvertisementPage(authedPage);
    const data = {
      title: `Лимит ${randomUUID()}`,
      description: 'Исправная настольная лампа.',
      price: scenario.price,
      quantity: scenario.quantity,
      photoPath,
    };
    // Act
    await form.open();
    await form.fillForm(data);
    await expect(form.photoPreview).toBeVisible();
    const photoSource = await form.photoPreview.getAttribute('src');
    await form.submit();

    // Assert
    await expect(form[scenario.error]).toBeVisible();
    await expect(form[scenario.error], 'Должна появиться ошибка превышения лимита').toHaveText(scenario.message);
    await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
    await expect(form.form).toBeVisible();
    await expect(form.titleInput, 'Название должно сохраниться').toHaveValue(data.title);
    await expect(form.descriptionInput, 'Описание должно сохраниться').toHaveValue(data.description);
    await expect(form.priceInput, 'Цена должна сохраниться').toHaveValue(String(data.price));
    await expect(form.quantityInput, 'Количество должно сохраниться').toHaveValue(String(data.quantity));
    await expect(form.photoPreview, 'Загруженное фото должно сохраниться').toBeVisible();
    await expect(form.photoPreview, 'В форме должна остаться выбранная фотография').toHaveAttribute('src', photoSource);
    expect(creationRequests, 'При ошибке лимита запрос создания должен отсутствовать').toHaveLength(0);
  });
}

test('Гость перенаправляется с публикации на вход', async ({ page }) => {
  // Arrange
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);

  // Act
  await form.open();

  // Assert
  await expect(page, 'Гость должен попасть на страницу входа').toHaveURL(/\/auth\/login$/);
  await expect(login.heading).toBeVisible();
});
