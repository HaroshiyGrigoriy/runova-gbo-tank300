export const UNAVAILABLE_MESSAGE = 'Онлайн-отправка временно недоступна. Свяжитесь с нами по контактам на сайте.';

export function getApplicationEndpoint() {
  const endpoint = import.meta.env.VITE_APPLICATION_API_URL?.trim();
  if (!endpoint) return '';
  try {
    const url = new URL(endpoint, window.location.origin);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
    if (import.meta.env.PROD && (url.protocol !== 'https:' || /^(localhost|127\.|\[::1\])/.test(url.hostname))) return '';
    return url.href;
  } catch {
    return '';
  }
}

export function validateApplication(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Введите имя';
  if (!form.city.trim()) errors.city = 'Укажите город';
  const phone = form.phone.trim();
  const digits = phone.replace(/\D/g, '');
  if (!/^\+?[\d\s()-]+$/.test(phone) || digits.length < 10 || digits.length > 15) errors.phone = 'Телефон некорректен';
  if (form.comment.length > 200) errors.comment = 'Максимум 200 символов';
  return errors;
}

export async function sendApp(formData) {
  if (Object.keys(validateApplication(formData)).length) throw new Error('Проверьте поля заявки.');
  const endpoint = getApplicationEndpoint();
  if (!endpoint) throw new Error(UNAVAILABLE_MESSAGE);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let response;
  let body;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
      body: JSON.stringify({
        name: formData.name.trim(), city: formData.city.trim(),
        phone: formData.phone.trim(), comment: formData.comment.trim(), source: formData.source,
      }),
      signal: controller.signal,
      redirect: 'error',
    });
    body = await response.text();
  } catch {
    // Do not retry automatically: the server may already have received the request.
    throw new Error('Не удалось получить подтверждение отправки. Проверьте связь и уточните получение заявки по контактам на сайте.');
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) throw new Error(`Сервер не подтвердил отправку (HTTP ${response.status}). Попробуйте позже или свяжитесь с нами напрямую.`);
  // Exact acknowledgement from GazForAutoBot; reject static-hosting HTML fallbacks.
  if (response.status !== 200 || body.trim() !== 'Заявка успешно отправлена') {
    throw new Error('Сервер вернул неизвестный ответ. Отправка заявки не подтверждена.');
  }
}
