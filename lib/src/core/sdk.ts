/**
 * Blueprin SDK - Main Entry Point
 */

import { PluginManager } from './plugin-manager.js';
import { EventBus } from './event-bus.js';
import { HookRegistry } from './hook-registry.js';
import { StorageAdapter, type StorageAdapterDriver } from './storage-adapter.js';
import { Logger } from './logger.js';
import { ConfigManager } from './config-manager.js';
import { ReportClient } from '../report/index.js';
import { PLUGIN_API_VERSION } from './constants.js';
import { ConnectorRegistry } from '../connector/index.js';
import { TelemetryManager } from '../telemetry/telemetry-manager.js';
import { WorkforceClient } from '../workforce/index.js';
import { ProjectClient } from '../project/index.js';
import { MaterialClient } from '../material/index.js';
import { RabClient } from '../rab/index.js';
import { ScheduleClient } from '../schedule/index.js';
import { MarketplaceClient } from '../marketplace/index.js';
import { AuthClient } from '../auth/index.js';
import { TakeoffClient } from '../takeoff/index.js';
import { BimClient } from '../bim/index.js';
import { CollabClient } from '../collab/index.js';
import { FieldClient } from '../field/index.js';
import { PreferencesManager } from '../preferences/index.js';
import type { UserPreferences } from '../preferences/types.js';
import type { SupabaseClientLike } from './deps.js';

/**
 * True for a {@link StorageAdapter} (or a compatible object exposing the
 * lifecycle methods the SDK calls). Plain `get`/`set` drivers return false
 * and get wrapped, so `sdk.init()` and plugin storage scoping work with them.
 */
function isFullStorageAdapter(
  storage: StorageAdapter | StorageAdapterDriver | undefined,
): storage is StorageAdapter {
  if (!storage) return false;
  if (storage instanceof StorageAdapter) return true;
  const candidate = storage as Partial<StorageAdapter>;
  return typeof candidate.init === 'function' && typeof candidate.createScoped === 'function';
}

/** Options accepted by the {@link BlueprinSDK} constructor. */
export interface BlueprinSDKOptions {
  appId?: string;
  supabaseUrl?: string;
  supabaseKey?: string;
  storagePrefix?: string;
  debug?: boolean;
  /** An existing `@supabase/supabase-js` client. */
  supabaseClient?: SupabaseClientLike;
  telemetryEnabled?: boolean;
  /** @deprecated Accepted for backward compatibility; currently unused. */
  apiUrl?: string;
  /** Backward-compatible nested config (used by the main app's plugin host). */
  config?: { supabaseUrl?: string; supabaseAnonKey?: string; debug?: boolean };
  /** Logger options; `prefix` overrides the default `[BlueprinSDK:<appId>]`. */
  logger?: { prefix?: string };
  /**
   * Custom storage. Either a {@link StorageAdapter} instance, used as-is, or
   * a plain driver object (`get`/`set`, optionally `remove`/`has`/`keys`/
   * `clear`, sync or async — e.g. backed by React Native AsyncStorage), which
   * the SDK wraps in a {@link StorageAdapter}.
   */
  storageAdapter?: StorageAdapter | StorageAdapterDriver;
  /** Initial user preferences passed to {@link PreferencesManager}. */
  preferences?: Partial<UserPreferences>;
}

export class BlueprinSDK {
  private _logger: Logger;
  private _config: ConfigManager;
  private _storage: StorageAdapter;
  private _eventBus: EventBus;
  private _hookRegistry: HookRegistry;
  private _pluginManager: PluginManager;
  private _report: ReportClient;
  private _connectors: ConnectorRegistry;
  private _workforce: WorkforceClient;
  private _projects: ProjectClient;
  private _materials: MaterialClient;
  private _rab: RabClient;
  private _schedule: ScheduleClient;
  private _marketplace: MarketplaceClient;
  private _auth: AuthClient;
  private _takeoff: TakeoffClient;
  private _bim: BimClient;
  private _collab: CollabClient;
  private _field: FieldClient;
  private _preferences: PreferencesManager;
  private _telemetry: TelemetryManager;
  private _initialized: boolean;

  constructor(options: BlueprinSDKOptions = {}) {
    const {
      appId = 'blueprin-app',
      supabaseUrl,
      supabaseKey,
      storagePrefix = 'blueprin_sdk',
      debug = false,
      supabaseClient,
      telemetryEnabled = false,
      // Backward-compatible aliases (used by main app plugin-host-context).
      // `apiUrl` is still accepted in BlueprinSDKOptions but has no effect.
      config,
      logger: loggerOption,
      storageAdapter,
    } = options;

    // Resolve backward-compatible config nesting
    const resolvedSupabaseUrl = supabaseUrl || config?.supabaseUrl;
    const resolvedSupabaseKey = supabaseKey || config?.supabaseAnonKey;
    const resolvedDebug = debug || config?.debug || false;

    // Logger prefix: use explicit prefix if provided, otherwise derive from appId
    const loggerPrefix = loggerOption?.prefix || `[BlueprinSDK:${appId}]`;
    this._logger = new Logger({ prefix: loggerPrefix, debug: resolvedDebug });
    this._config = new ConfigManager({ appId, storagePrefix });
    this._storage = isFullStorageAdapter(storageAdapter) ? storageAdapter : new StorageAdapter({
      prefix: storagePrefix,
      supabaseClient,
      supabaseUrl: resolvedSupabaseUrl,
      supabaseKey: resolvedSupabaseKey,
      logger: this._logger,
      adapter: storageAdapter,
    });
    this._eventBus = new EventBus({ logger: this._logger });
    this._hookRegistry = new HookRegistry({ logger: this._logger });
    this._telemetry = new TelemetryManager({
      logger: this._logger,
      appId,
      enabled: telemetryEnabled,
    });
    this._pluginManager = new PluginManager({
      sdk: this,
      eventBus: this._eventBus,
      hookRegistry: this._hookRegistry,
      storage: this._storage,
      logger: this._logger,
      config: this._config,
      telemetry: this._telemetry,
    });
    this._report = new ReportClient({
      hooks: this._hookRegistry,
      events: this._eventBus,
      logger: this._logger,
    });
    this._connectors = new ConnectorRegistry({
      storage: this._storage,
    });
    this._workforce = new WorkforceClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
    });
    this._projects = new ProjectClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
    });
    this._materials = new MaterialClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
      supabaseClient,
    });
    this._rab = new RabClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
      logger: this._logger,
    });
    this._schedule = new ScheduleClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
    });
    this._marketplace = new MarketplaceClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
      supabaseClient,
    });
    this._auth = new AuthClient({
      storage: this._storage,
      events: this._eventBus,
      supabaseClient,
    });
    this._takeoff = new TakeoffClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
    });
    this._bim = new BimClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
    });
    this._collab = new CollabClient({
      storage: this._storage,
      events: this._eventBus,
    });
    this._field = new FieldClient({
      storage: this._storage,
      hooks: this._hookRegistry,
      events: this._eventBus,
    });
    this._preferences = new PreferencesManager({
      storage: this._storage,
      events: this._eventBus,
      initialPreferences: options.preferences,
    });
    this._initialized = false;
    this._setupLifecycleTelemetry();
  }

  _setupLifecycleTelemetry() {
    this._eventBus.on('blueprin:plugin:registered', (data) => {
      this._telemetry.track('plugin_registered', { pluginId: data.pluginId, manifest: data.manifest }, { pluginId: data.pluginId });
    });
    this._eventBus.on('blueprin:plugin:activated', (data) => {
      this._telemetry.track('plugin_activated', { pluginId: data.pluginId }, { pluginId: data.pluginId });
    });
    this._eventBus.on('blueprin:plugin:deactivated', (data) => {
      this._telemetry.track('plugin_deactivated', { pluginId: data.pluginId }, { pluginId: data.pluginId });
    });
    this._eventBus.on('blueprin:plugin:error', (data) => {
      this._telemetry.track('plugin_error', { pluginId: data.pluginId, error: data.error?.message || String(data.error) }, { pluginId: data.pluginId });
    });
  }

  get version() {
    return PLUGIN_API_VERSION;
  }

  /*
   * The module getters below are typed `any` in the 1.x API. Their concrete
   * types (PluginManager, EventBus, CollabClient, ...) are stricter than what
   * existing TypeScript consumers were compiled against (e.g. callbacks that
   * return a value where `void` is declared), so narrowing them is deferred to
   * the next major version. The private fields are fully typed.
   */
  /* eslint-disable @typescript-eslint/no-explicit-any -- see comment above */
  get plugins(): any {
    return this._pluginManager;
  }

  get events(): any {
    return this._eventBus;
  }

  get hooks(): any {
    return this._hookRegistry;
  }

  get storage(): any {
    return this._storage;
  }

  get config(): any {
    return this._config;
  }

  get logger(): any {
    return this._logger;
  }

  get telemetry(): any {
    return this._telemetry;
  }

  get reports(): any {
    return this._report;
  }

  get connectors(): any {
    return this._connectors;
  }

  get workforce(): any {
    return this._workforce;
  }

  get projects(): any {
    return this._projects;
  }

  get materials(): any {
    return this._materials;
  }

  get rab(): any {
    return this._rab;
  }

  get schedule(): any {
    return this._schedule;
  }

  get marketplace(): any {
    return this._marketplace;
  }

  get auth(): any {
    return this._auth;
  }

  get takeoff(): any {
    return this._takeoff;
  }

  get bim(): any {
    return this._bim;
  }

  get collab(): any {
    return this._collab;
  }

  get field(): any {
    return this._field;
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  get preferences(): PreferencesManager {
    return this._preferences;
  }

  async init() {
    if (this._initialized) {
      this._logger.warn('SDK already initialized');
      return;
    }

    this._logger.info('Initializing Blueprin SDK v' + PLUGIN_API_VERSION);

    await this._storage.init();
    await this._config.init();
    await this._pluginManager.init();

    this._initialized = true;
    this._logger.info('SDK initialized successfully');
  }

  /**
   * Alias for init() — backward-compatible with main app calling sdk.initialize()
   */
  async initialize() {
    return this.init();
  }

  async destroy() {
    if (!this._initialized) return;

    this._logger.info('Destroying SDK');

    await this._pluginManager.destroyAll();
    this._eventBus.removeAllListeners();
    this._hookRegistry.clear();

    this._initialized = false;
    this._logger.info('SDK destroyed');
  }

  getInfo() {
    return {
      version: PLUGIN_API_VERSION,
      plugins: this._pluginManager.list().length,
      hooks: this._hookRegistry.count(),
      events: this._eventBus.listenerCount(),
      initialized: this._initialized,
    };
  }
}
