/**
 * Structural dependency types for the domain clients.
 *
 * Clients only need a handful of methods from the SDK's storage, event bus,
 * hook registry and logger, so they accept anything with that shape. This
 * keeps them usable with the SDK's own instances (`sdk.storage`, `sdk.events`,
 * ...) as well as with lightweight test doubles or custom adapters.
 */

import type { Logger } from './logger.js';

/**
 * Minimal key/value storage used by the domain clients. `StorageAdapter`
 * satisfies it, and so does a plain `{ get, set }` object (sync or async).
 */
export interface StorageLike {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- stored values are arbitrary JSON written by the SDK itself; each client knows the shape it stored
  get(key: string): any;
  set(key: string, value: unknown): unknown;
}

/** Minimal event emitter used by the domain clients (`EventBus` satisfies it). */
export interface EventsLike {
  emit(eventName: string, data?: unknown): unknown;
}

/**
 * Minimal hook runner used by the domain clients (`HookRegistry` satisfies
 * it). Hooks receive a context object and resolve to the (possibly updated)
 * context.
 */
export interface HooksLike {
  executeBefore<T>(hookName: string, context: T): T | Promise<T>;
  executeAfter<T>(hookName: string, context: T): T | Promise<T>;
}

/** Logger methods the SDK calls. */
export type LoggerLike = Pick<Logger, 'debug' | 'info' | 'warn' | 'error'>;

/**
 * A `@supabase/supabase-js` client. Typed loosely so the SDK does not take a
 * hard dependency on the Supabase package or pin its major version.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- see doc comment
export type SupabaseClientLike = any;

