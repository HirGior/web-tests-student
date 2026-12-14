import { randomUUID } from 'node:crypto';
import { test as base, expect } from './auth.fixture.js';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import { createAdvertisement, deleteOwnedAdvertisement } from '../helpers/advertisements.js';

export const test = base.extend({
  creationRequests: async ({ page, advertisements }, use) => {
    const requests = [];
    const pending = [];
    const onRequest = request => {
      if (request.method() !== 'POST'
        || new URL(request.url()).pathname !== '/api/v1/advertisement') return;

      requests.push(request.url());
      const capture = request.response().then(async response => {
        if (response?.ok()) {
          advertisements.rememberCreated(await response.json());
        }
      }).catch(error => ({ error }));
      pending.push(capture);
    };
    page.on('request', onRequest);
    try {
      await use(requests);
    } finally {
      page.off('request', onRequest);
      const results = await Promise.all(pending);
      const failed = results.find(result => result?.error);
      if (failed) {
        throw new Error('Не удалось сохранить ID опубликованного объявления', {
          cause: failed.error,
        });
      }
    }
  },

  advertisements: async ({ request }, use) => {
    const auth = await login(request, loadCredentials());
    const createdIds = new Set();

    function rememberCreated(ad) {
      if (typeof ad?.id !== 'string' || !ad.id.trim()) {
        throw new Error('В ответе создания объявления отсутствует ID');
      }
      createdIds.add(ad.id);
      return ad;
    }

    async function create() {
      const ad = await createAdvertisement(request, auth.token, {
        title: `Лампа ${randomUUID()}`,
        description: 'Настольная лампа с регулируемой яркостью.',
        price: 1234,
        quantity: 2,
      });
      return rememberCreated(ad);
    }

    try {
      await use({ create, rememberCreated });
    } finally {
      const failures = [];
      for (const id of createdIds) {
        try {
          await deleteOwnedAdvertisement(request, auth, id);
        } catch (error) {
          failures.push(error.message);
        }
      }
      if (failures.length) {
        throw new Error(failures.join('\n'));
      }
    }
  },
});

export { expect };
