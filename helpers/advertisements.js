import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const endpoint = '/api/v1/advertisement';
export const photoPath = fileURLToPath(new URL('./test-photo.png', import.meta.url));

export async function createAdvertisement(request, token, fields) {
  const response = await request.post(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      ...fields,
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: await readFile(photoPath),
      },
    },
  });
  if (!response.ok()) {
    throw new Error(`Создание объявления «${fields.title}»: HTTP ${response.status()}`);
  }
  return response.json();
}

export async function deleteOwnedAdvertisement(request, auth, id) {
  const options = {
    params: { id },
    headers: { Authorization: `Bearer ${auth.token}` },
  };
  const lookup = await request.get(endpoint, options);
  if (lookup.status() === 404) return;
  if (!lookup.ok()) {
    throw new Error(`Проверка владельца объявления ${id}: HTTP ${lookup.status()}`);
  }
  const ad = await lookup.json();
  if (!auth.user.id || ad.id !== id || ad.user_id !== auth.user.id) {
    throw new Error(`Удаление отменено: для объявления ${id} ожидался владелец ${auth.user.id}, получены ID ${ad.id} и владелец ${ad.user_id}`);
  }

  const removal = await request.delete(endpoint, options);
  if (!removal.ok() && removal.status() !== 404) {
    throw new Error(`Удаление объявления ${id}: HTTP ${removal.status()}`);
  }
}
