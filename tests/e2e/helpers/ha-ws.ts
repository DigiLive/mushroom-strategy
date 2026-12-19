import {
  AreaRegistryEntry,
  DeviceRegistryEntry,
  EntityRegistryEntry,
  FloorRegistryEntry,
} from '@digilive/home-assistant-frontend-types';
import {
  Connection,
  createConnection,
  createLongLivedTokenAuth,
  ERR_CANNOT_CONNECT,
  ERR_CONNECTION_LOST,
  ERR_HASS_HOST_REQUIRED,
  ERR_INVALID_AUTH,
  ERR_INVALID_HTTPS_TO_HTTP,
} from 'home-assistant-js-websocket';
import WebSocket from 'ws';

import { RegistryContext } from '../types/home-assistant';
import { StrategyConfig } from '../types/test-cases';

// home-assistant-js-websocket expects a global WebSocket implementation in Node environments.
if (typeof globalThis.WebSocket === 'undefined') {
  globalThis.WebSocket = WebSocket as unknown as typeof globalThis.WebSocket;
}

/**
 * Formats connection errors raised by `home-assistant-js-websocket` into readable messages.
 *
 * @param error - Error or numeric error code thrown by `createConnection`.
 * @returns Descriptive error instance.
 */
function toConnectionError(error: unknown): Error {
  switch (error) {
    case ERR_INVALID_AUTH:
      return new Error('Home Assistant WS auth failed: invalid long-lived access token');
    case ERR_CANNOT_CONNECT:
      return new Error('Unable to connect to Home Assistant WebSocket API');
    case ERR_CONNECTION_LOST:
      return new Error('Home Assistant WebSocket connection was lost');
    case ERR_HASS_HOST_REQUIRED:
      return new Error('Home Assistant host URL is required');
    case ERR_INVALID_HTTPS_TO_HTTP:
      return new Error('Cannot connect from HTTPS context to insecure HTTP Home Assistant URL');
    default:
      return error instanceof Error ? error : new Error(`Home Assistant WS connection error: ${String(error)}`);
  }
}

/**
 * Client for communicating with Home Assistant over its WebSocket API using a Long-Lived Access Token.
 *
 * Wraps `home-assistant-js-websocket` to provide dashboard configuration read/save/restore and
 * registry lookups for Playwright E2E tests.
 */
export class HomeAssistantWsClient {
  private connection: Connection | null = null;
  private connectPromise: Promise<Connection> | null = null;
  private readonly normalizedBaseUrl: string;

  /**
   * Initializes a new Home Assistant WebSocket client instance.
   *
   * @param baseUrl - Base HTTP or HTTPS URL of the Home Assistant instance.
   * @param token - Administrator Long-Lived Access Token used to authenticate the WebSocket session.
   */
  constructor(
    baseUrl: string,
    private readonly token: string
  ) {
    // Strip trailing slashes so `createLongLivedTokenAuth` builds clean endpoints.
    this.normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
  }

  /**
   * Ensures a Home Assistant Lovelace dashboard URL path is non-empty.
   *
   * @param urlPath - Dashboard URL slug to validate.
   *
   * @throws {Error} When `urlPath` is empty or whitespace-only.
   */
  private assertValidUrlPath(urlPath: string): void {
    // Reject blank dashboard URL paths before sending Lovelace WebSocket commands.
    if (urlPath.trim().length === 0) {
      throw new Error('Home Assistant dashboard urlPath must not be empty');
    }
  }

  /**
   * Connects to Home Assistant and returns an authenticated `Connection` instance.
   *
   * Concurrent calls share the same in-flight connection attempt. `setupRetry: 0` ensures E2E test failures surface
   * immediately instead of retrying in the background.
   *
   * @returns Authenticated `Connection` instance.
   * @throws {Error} When authentication or initial connection fails.
   */
  async connect(): Promise<Connection> {
    if (this.connection) {
      return this.connection;
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    const auth = createLongLivedTokenAuth(this.normalizedBaseUrl, this.token);

    // Open a new Home Assistant WebSocket session without background retries so failures surface fast.
    this.connectPromise = createConnection({
      auth,
      setupRetry: 0,
    })
      .then((conn) => {
        // Clear the cached connection when Home Assistant closes or drops the WebSocket socket.
        const handleDisconnected = (): void => {
          if (this.connection === conn) {
            this.connection = null;
          }
        };

        conn.addEventListener('disconnected', handleDisconnected);
        this.connection = conn;
        return conn;
      })
      .catch((err: unknown) => {
        throw toConnectionError(err);
      })
      .finally(() => {
        this.connectPromise = null;
      });

    return this.connectPromise;
  }

  /**
   * Sends a WebSocket command to Home Assistant and waits for its result payload.
   *
   * @typeParam T - Expected result payload returned by the WebSocket command.
   * @param type - WebSocket command name (for example, `lovelace/config/save`).
   * @param payload - Additional command fields merged into the message payload.
   * @returns Resolves to the typed command result.
   */
  async call<T>(type: string, payload: Record<string, unknown> = {}): Promise<T> {
    const conn = await this.connect();
    return conn.sendMessagePromise<T>({ type, ...payload });
  }

  /**
   * Retrieves the stored Lovelace configuration for a dashboard URL path.
   *
   * @param urlPath - Dashboard URL slug (for example, `dashboard-mushroom`).
   * @returns Dashboard configuration returned by `lovelace/config`.
   */
  async getDashboardConfig(urlPath: string): Promise<unknown> {
    this.assertValidUrlPath(urlPath);

    return this.call('lovelace/config', { url_path: urlPath, force: false });
  }

  /**
   * Persists a Lovelace dashboard configuration to Home Assistant over WebSocket.
   *
   * @param urlPath - Dashboard URL slug (for example, `dashboard-mushroom`).
   * @param config - Lovelace configuration payload to write to Home Assistant.
   * @returns Resolves once `lovelace/config/save` succeeds.
   */
  async saveDashboardConfig(urlPath: string, config: unknown): Promise<void> {
    this.assertValidUrlPath(urlPath);

    await this.call('lovelace/config/save', {
      url_path: urlPath,
      config,
    });
  }

  /**
   * Saves a `custom:mushroom-strategy` dashboard configuration for the specified URL path.
   *
   * @param urlPath - Dashboard URL slug (for example, `dashboard-mushroom`).
   * @param options - Strategy options object to store under `strategy.options`.
   * @returns Resolves once `lovelace/config/save` succeeds.
   */
  async saveStrategyOptions(urlPath: string, options: Record<string, unknown> = {}): Promise<void> {
    const config: StrategyConfig = {
      strategy: {
        type: 'custom:mushroom-strategy',
        options,
      },
    };

    await this.saveDashboardConfig(urlPath, config);
  }

  /**
   * Retrieves the Home Assistant registries.
   *
   * @returns The registered floors, areas, devices, and entities.
   */
  async getRegistries(): Promise<RegistryContext> {
    const [floors, areas, devices, entities] = await Promise.all([
      this.call<FloorRegistryEntry[]>('config/floor_registry/list'),
      this.call<AreaRegistryEntry[]>('config/area_registry/list'),
      this.call<DeviceRegistryEntry[]>('config/device_registry/list'),
      this.call<EntityRegistryEntry[]>('config/entity_registry/list'),
    ]);

    return { floors, areas, devices, entities };
  }

  /**
   * Closes the active WebSocket connection if one is open.
   */
  close(): void {
    const conn = this.connection;
    this.connection = null;

    if (conn) {
      conn.close();
    }
  }
}
