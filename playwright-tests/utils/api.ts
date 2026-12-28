import { expect, type APIRequestContext } from '@playwright/test';

export const API = 'services/bank';
export const headers = { Accept: 'application/json' };

// GET that must answer 200, returned as JSON
export async function getJson(request: APIRequestContext, path: string) {
  const response = await request.get(`${API}/${path}`, { headers });
  expect(response.status(), path).toBe(200);
  return response.json();
}
