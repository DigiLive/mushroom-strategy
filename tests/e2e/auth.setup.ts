import fs from 'fs';
import path from 'path';

import { test as setup } from '@playwright/test';

import { resolveTestEnv } from './helpers/environment';

const authFile = path.resolve(__dirname, '.auth/user.json');

/**
 * Writes Playwright storage state seeded with `hassTokens` from `HA_TOKEN` so browser tests authenticate without
 * triggering a UI login or creating new tokens.
 *
 * @returns {void} Writes storage state synchronously to disk.
 */
setup('authenticate with Home Assistant', () => {
  const { haUrl, haToken } = resolveTestEnv();

  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  const storageState = {
    cookies: [],
    origins: [
      {
        origin: haUrl,
        localStorage: [
          {
            name: 'hassTokens',
            value: JSON.stringify({
              hassUrl: haUrl,
              clientId: `${haUrl}/`,
              access_token: haToken,
              token_type: 'Bearer',
              expires_in: 31536000,
              expires: Date.now() + 365 * 24 * 60 * 60 * 1000,
            }),
          },
        ],
      },
    ],
  };

  fs.writeFileSync(authFile, JSON.stringify(storageState, null, 2), 'utf8');
});
