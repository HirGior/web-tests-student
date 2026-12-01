import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { loadCredentials } from '../../configs/environment.js';
import { randomUUID } from 'node:crypto';
import { RegistrationPage } from '../../pages/registrationPage.js';

test('Пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();

  // Act
  await loginPopup.submit();

  // Assert
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('Вход через API позволяет увидеть email в профиле', async ({ authedPage }) => {
  // Arrange
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  // Act
  await mainPage.openProfile();

  // Assert
  await expect(profilePage.email(email)).toBeVisible();
});
test('Регистрация позволяет увидеть email нового пользователя в профиле', async ({ page }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  const registrationPage = new RegistrationPage(page);
  const profilePage = new ProfilePage(page);

  const user = {
    firstName: 'Тест',
    lastName: 'Студент',
    email: `student-${randomUUID()}@example.com`,
    password: 'Student123Aa!',
  };

  await mainPage.open();
  await mainPage.openLogin();

  // Act
  await loginPopup.openRegistration();
  await registrationPage.fillForm(user);
  await registrationPage.submit();
  await mainPage.openProfile();

  // Assert
  await expect(profilePage.email(user.email)).toBeVisible();
});
