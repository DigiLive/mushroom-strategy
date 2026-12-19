/**
 * Sends a request to the Home Assistant configuration API.
 *
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param path - The API endpoint path, relative to `/api/`.
 * @param method - The HTTP method.
 * @param body - The optional request body.
 * @returns A promise that resolves when the request succeeds.
 * @throws {Error} If the API request fails.
 */
export async function requestConfig(
  haUrl: string,
  haToken: string,
  path: string,
  method: 'POST' | 'DELETE',
  body?: Record<string, unknown>
): Promise<void> {
  const response = await fetch(`${haUrl.replace(/\/+$/, '')}/api/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${haToken}`,
      'Content-Type': 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    const responseBody = await response.text();

    throw new Error(`Home Assistant API request failed (${response.status} ${response.statusText}): ${responseBody}`);
  }
}
