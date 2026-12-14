# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Сделайте **один форк** этого репозитория в свой аккаунт. В нём вы напишете первый UI-тест, затем примените Page Object и выполните лабораторную. Готовых решений в исходной заготовке нет.

Все задания доступны заранее для подготовки. **Сейчас выполняйте и сдавайте только первую практику по автоматизации UI.** Архитектуру и лабораторную можно изучить заранее; к их выполнению и сдаче переходите после соответствующих занятий и объявления преподавателя. Продолжайте работу в этом же форке.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | **Сейчас** | Проверить ошибки пустой формы входа | Один тест с двумя проверками |
| [Практика по архитектуре](docs/02-architecture.md) | **Для ознакомления — следующее занятие** | После изучения ООП и архитектуры перенести первый тест на Page Object и добавить два сценария | Три независимых теста, включая вход через API с фикстурой |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | 10 UI-тестов: 5 на публикацию объявления и 5 на избранное |

Каталоги pages, helpers, configs и fixtures созданы для практики по архитектуре. Тест первой практики перенесён в tests/practice/login.spec.js.

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

Первую практику выполняйте гостем. Для сценария «Вход через API» в практике по архитектуре подготовьте учебный аккаунт и локальный .env по .env.example. Этот аккаунт можно использовать и в лабораторной. Фотография helpers/test-photo.png понадобится для объявлений.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

Тест пустой формы реализован и перенесён в tests/practice/login.spec.js. Учебные TODO и throw удалены.

При падении Playwright сохраняет screenshot и trace в test-results. В HTML-отчёте можно открыть trace; локально его также можно посмотреть командой `npx playwright show-trace`, указав путь к trace.zip. Результаты запусков и данные сессии исключены из Git.

## Первая практика

В [tests/practice/login.spec.js](tests/practice/login.spec.js) сохранён тест первой практики:

1. Откройте главную страницу.
2. Откройте форму входа.
3. Отправьте форму с пустыми email и паролем.
4. Проверьте сообщения **«Email обязателен»** и **«Пароль обязателен»**.

Локаторы найдены на стенде. Подробности и критерии готовности — в [задании первой практики](docs/01-first-test.md).

## Практика по архитектуре UI-тестов

Реализованы три независимых сценария в `tests/practice/login.spec.js`:

1. **Пустая форма** — проверка сообщений «Email обязателен» и «Пароль обязателен».
2. **Вход через API** — подготовка авторизованной страницы и проверка email учебного аккаунта в профиле.
3. **Регистрация** — создание пользователя через форму и проверка его email в профиле. Для каждого запуска генерируется уникальный email.

Каждый тест разделён на Arrange, Act и Assert. Локаторы и действия вынесены в Page Object, проверки результата находятся в тестах.

### Структура

- `pages/basePage.js` — хранение страницы браузера и открытие пути.
- `pages/mainPage.js` — открытие формы входа и профиля через меню.
- `pages/loginPopupPage.js` — отправка формы входа, локаторы ошибок и переход к регистрации.
- `pages/profilePage.js` — локатор email в профиле.
- `pages/registrationPage.js` — заполнение и отправка формы регистрации.
- `helpers/auth.js` — вход через API и установка сессии в localStorage.
- `fixtures/auth.fixture.js` — фикстура `authedPage`.
- `configs/environment.js` — адрес стенда и загрузка учётных данных.
- `tests/practice/login.spec.js` — сценарии и проверки.

### Настройки

Используется Node.js 24 LTS. Скопируйте `.env.example` в `.env` и заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` данными учебного аккаунта Testboard.

Адрес стенда задаётся через `BASE_URL`. По умолчанию используется `https://testboard.avito.com`.

Файл `.env` исключён из Git. Гостевые сценарии могут запускаться без него.

### Запуск

Команды выполняются из корня проекта. Для PowerShell используется `npm.cmd`.

```powershell
# Все сценарии практики
npm.cmd test -- tests/practice

# Каждый сценарий отдельно
npm.cmd test -- tests/practice -g "Пустая форма"
npm.cmd test -- tests/practice -g "Вход через API"
npm.cmd test -- tests/practice -g "Регистрация"

# Весь набор три раза — ожидается 9 passed
npm.cmd test -- tests/practice --repeat-each=3

# Запуск с видимым браузером
npm.cmd test -- tests/practice --headed

# Открытие HTML-отчёта
npm.cmd run report
```

## Лабораторная работа

Реализованы 10 UI-тестов на JavaScript и Playwright.

### Покрытие

В `tests/create/create.spec.js` находятся пять сценариев публикации объявления.

- Успешная публикация с проверкой в профиле, поиске и карточке.
- Проверка обязательных полей пустой формы.
- Отклонение цены выше 1 000 000 ₽.
- Отклонение количества больше 100.
- Перенаправление гостя на страницу входа.

В `tests/favorites/favorites.spec.js` находятся пять гостевых сценариев.

- Первое открытие пустого избранного.
- Добавление объявления из каталога.
- Сохранение избранного после обновления страницы.
- Удаление объявления и проверка сердечка в каталоге.
- Поиск без совпадений и восстановление списка после очистки поиска.

### Подготовка

Требуется Node.js версии 22.15 или выше. Команды выполняются из корня проекта.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
```

Создайте локальный `.env` по образцу `.env.example` и заполните
`E2E_USER_EMAIL` и `E2E_USER_PASSWORD` данными учебного аккаунта.

Адрес сайта задаётся через `BASE_URL`. По умолчанию используется
`https://testboard.avito.com`.

Фотография находится в `helpers/test-photo.png`. Общий путь к ней
экспортируется из `helpers/advertisements.js`.

### Организация тестов

Локаторы и действия находятся в `pages`, запросы к API — в `helpers`,
подготовка и очистка данных — в `fixtures`. В тестах используются
комментарии Arrange / Act / Assert.

Каждый тест получает отдельный контекст браузера. Для публикации
используется фикстура `authedPage`. В сценариях избранного браузер
остаётся гостевым, а объявления создаются через API учебного аккаунта.

Названия объявлений уникальны. Фикстура сохраняет ID созданных
объявлений и после теста проверяет владельца перед удалением.
Очистка выполняется и при падении проверки.

### Запуск

```powershell
# Один сценарий по названию
npx.cmd playwright test tests/create -g "Пустая форма показывает три обязательные ошибки"

# Все десять тестов лабораторной
npx.cmd playwright test tests/create tests/favorites

# Три повтора лабораторной — 30 запусков
npx.cmd playwright test tests/create tests/favorites --repeat-each=3

# Весь проект — 13 тестов, включая предыдущую практику
npx.cmd playwright test

# Открыть HTML-отчёт последнего прогона
npx.cmd playwright show-report
```


## Сохранение работы

После выполнения задания проверьте состав изменений, создайте коммит и отправьте его в свой форк:

```bash
git status
git add pages helpers fixtures configs tests playwright.config.js README.md
git diff --cached
git commit -m "Add Page Objects and independent UI scenarios"
git push origin main
git rev-parse HEAD
```

Преподавателю передайте ссылку на свой форк и SHA коммита текущего задания. Сохраните тест и продолжайте работу в этом же репозитории после следующих занятий; повторный форк не нужен. Для следующих заданий добавляйте в коммит созданные модули и тесты.

В Git не должны попадать .env, пароли, токены, сохранённые сессии, node_modules и результаты запусков. Перед отправкой проверяйте `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)
