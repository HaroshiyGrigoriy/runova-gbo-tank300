// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import Request from '../src/components/Request';
import Modal from '../src/components/Modal';
import { sendApp } from '../src/services/appService';

// Synthetic inputs stay inside the mocked fetch; no network calls are made.
const data = { name: 'Тест', city: 'Тестовый город', phone: '+7 (000) 000-00-00', comment: '' };
const ok = () => new Response('Заявка успешно отправлена', { status: 200 });
let fetchMock;
beforeEach(() => {
  vi.stubEnv('VITE_APPLICATION_API_URL', 'https://api.example.invalid/sendApp');
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.useRealTimers(); });
function fill() {
  for (const [name, value] of Object.entries(data)) {
    fireEvent.change(document.querySelector(`[name="${name}"]`), { target: { value } });
  }
}
for (const [name, Component] of [['Request', Request], ['Modal', Modal]]) {
  describe(name, () => {
    const mount = () => render(<Component onClose={vi.fn()} source="test-modal" />);
    it('shows success only after server acknowledgement, with the shared payload', async () => {
      let resolve;
      fetchMock.mockImplementation(() => new Promise(r => { resolve = r; }));
      mount(); fill(); fireEvent.submit(document.querySelector('form'));
      expect(screen.queryByText('Заявка отправлена')).toBeNull();
      resolve(ok());
      await screen.findByText('Заявка отправлена');
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][0]).toBe('https://api.example.invalid/sendApp');
      expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ ...data, source: name === 'Request' ? 'request-section' : 'test-modal' });
    });
    it('keeps entered data on network failure and allows retry', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('network')).mockResolvedValueOnce(ok());
      mount(); fill(); fireEvent.submit(document.querySelector('form'));
      expect((await screen.findByRole('alert')).textContent).toContain('Не удалось получить подтверждение');
      expect(document.querySelector('[name="name"]').value).toBe(data.name);
      expect(screen.queryByText('Заявка отправлена')).toBeNull();
      fireEvent.submit(document.querySelector('form'));
      await screen.findByText('Заявка отправлена');
    });
    it.each([
      [500, '{"message":"backend error"}'],
      [502, '<html>Bad gateway</html>'],
      [400, ''],
    ])('handles HTTP %s without masking the status', async (status, body) => {
      fetchMock.mockResolvedValue(new Response(body, { status }));
      mount(); fill(); fireEvent.submit(document.querySelector('form'));
      expect((await screen.findByRole('alert')).textContent).toContain(`HTTP ${status}`);
      expect(screen.queryByText('Заявка отправлена')).toBeNull();
    });
    it('rejects invalid input even on a programmatic submission', async () => {
      mount();
      fireEvent.submit(document.querySelector('form'));
      expect(screen.getByText('Введите имя')).toBeTruthy();
      fill();
      fireEvent.change(document.querySelector('[name="phone"]'), { target: { value: '1 (--------)' } });
      fireEvent.submit(document.querySelector('form'));
      expect(screen.getByText('Телефон некорректен')).toBeTruthy();
      expect(fetchMock).not.toHaveBeenCalled();
    });
    it('guards repeated submit events before a render and while pending', async () => {
      let resolve;
      fetchMock.mockImplementation(() => new Promise(r => { resolve = r; }));
      mount(); fill();
      const form = document.querySelector('form');
      fireEvent.submit(form); fireEvent.submit(form); fireEvent.submit(form);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: 'Отправка заявки' }).disabled).toBe(true);
      resolve(ok()); await screen.findByText('Заявка отправлена');
    });
    it('disables submission without an API and explains availability', () => {
      vi.stubEnv('VITE_APPLICATION_API_URL', '');
      mount(); fill();
      expect(screen.getByRole('button', { name: 'Отправить' }).disabled).toBe(true);
      expect(screen.getByRole('alert').textContent).toContain('временно недоступна');
      fireEvent.submit(document.querySelector('form'));
      expect(fetchMock).not.toHaveBeenCalled();
    });
    it('rejects a static hosting fallback instead of claiming success', async () => {
      fetchMock.mockResolvedValue(new Response('<html>SPA</html>', { status: 200 }));
      mount(); fill(); fireEvent.submit(document.querySelector('form'));
      expect((await screen.findByRole('alert')).textContent).toContain('неизвестный ответ');
      expect(screen.queryByText('Заявка отправлена')).toBeNull();
    });
  });
}

describe('service safeguards', () => {
  it('does not send invalid fields directly through the service', async () => {
    await expect(sendApp({ ...data, comment: 'x'.repeat(201) })).rejects.toThrow('Проверьте');
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it.each(['http://localhost:8080/sendApp', 'http://api.example.invalid/sendApp', 'javascript:alert(1)'])('rejects unsafe production endpoint %s', async endpoint => {
    vi.stubEnv('PROD', true); vi.stubEnv('VITE_APPLICATION_API_URL', endpoint);
    await expect(sendApp(data)).rejects.toThrow('временно недоступна');
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('times out without retrying or claiming delivery', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    const promise = expect(sendApp(data)).rejects.toThrow('Не удалось получить подтверждение');
    await vi.advanceTimersByTimeAsync(15000); await promise;
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
