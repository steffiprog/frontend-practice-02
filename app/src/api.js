const API_URL = '/api/books';

async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Не удалось связаться с сервером. Проверьте, запущен ли backend.');
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map((entry) => entry.msg).join('; ')
      : typeof detail === 'string' ? detail : `Ошибка HTTP ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export const booksApi = {
  getAll: () => request(),
  getById: (id) => request(`/${id}`),
  create: (book) => request('', { method: 'POST', body: JSON.stringify(book) }),
  update: (id, patch) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
