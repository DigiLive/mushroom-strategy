// noinspection JSUnusedGlobalSymbols

import { DeviceRegistryEntry, EntityCategory, EntityRegistryEntry } from '@digilive/home-assistant-frontend-types';
import { HassEntities } from 'home-assistant-js-websocket';

import { RegistryEntry, StrategyConfig } from '../types/strategy/strategy-generics';

import { Registry } from '../Registry';

import { compareValues, getSortPriority } from './auxiliaries';
import { logMessage, lvlWarn } from './debug';

/**
 * A class for filtering and sorting arrays of Home Assistant's registry entries.
 *
 * Supports chaining for building complex filter queries.
 *
 * @typeParam T The specific type of RegistryEntry being filtered.
 * @typeParam K A property name of the specific entry-type.
 */
class RegistryFilter<T extends RegistryEntry, K extends keyof T = keyof T> {
  private readonly entries: T[];
  private filters: (((entry: T) => boolean) | ((entry: T, index: number) => boolean))[] = [];
  private readonly entryIdentifier: ('entity_id' | 'area_id' | 'id') & K;
  private invertNext: boolean = false;

  /**
   * Creates a RegistryFilter.
   *
   * @param entries - Registry entries to filter.
   */
  constructor(entries: T[]) {
    this.entries = entries;
    this.entryIdentifier = (
      entries.length === 0 || 'entity_id' in entries[0] ? 'entity_id' : 'floor_id' in entries[0] ? 'area_id' : 'id'
    ) as ('entity_id' | 'area_id' | 'id') & K;
  }

  /**
   * Inverts the outcome of the next filter method in the chain.
   *
   * @returns This instance for chaining.
   *
   * @remarks
   * Double chaining like `.not().not().whereX()` cancels out the inversion for whereX().
   */
  not(): this {
    this.invertNext = !this.invertNext;

    return this;
  }

  /**
   * Resets the internal filter chain, allowing the instance to be reused for new filtering operations on the same set
   * of entries.
   *
   * @returns This instance for chaining.
   */
  resetFilters(): this {
    this.filters = [];
    this.invertNext = false;

    return this;
  }

  /**
   * Adds a custom filter predicate to the filter chain.
   *
   * @param predicate - A function that takes a registry entry and returns true if it should be included.
   *
   * @returns This instance for chaining.
   */
  where(predicate: (entry: T) => boolean): this {
    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Applies a set of filters only if a condition is met.
   *
   * @param condition - The condition to check.
   * @param callback - A function that receives the filter instance and applies more filters.
   *
   * @returns This instance for chaining.
   */
  when(condition: boolean, callback: (filter: this) => this): this {
    if (condition) {
      return callback(this);
    }
    return this;
  }

  /**
   * Filters entries by their `area_id`.
   *
   * @param [areaId] - The area id to match.
   * @param [expandToDevice] - Whether to evaluate the device's `area_id` (see remarks).
   *
   * @returns This instance for chaining.
   *
   * @remarks
   * The entry's `area_id` must match `areaId` (with special handling for 'undisclosed').
   *
   * If `expandToDevice` is true, additional rules apply based on `areaId`:
   * 1. `areaId` is `null`/`undefined`: The device's `area_id` must be `null`.
   * 2. `areaId` is `'undisclosed'`: The device's `area_id` must match or be `'undisclosed'`/`null`.
   * 3. For other `areaId` values: If entry's `area_id` is `'undisclosed'`, the device's `area_id` must match `areaId`.
   */
  whereAreaId(areaId?: string | null, expandToDevice: boolean = true): this {
    const predicate = (entry: T) => {
      const entryObject = entry as EntityRegistryEntry;
      let deviceAreaId: string | null | undefined;

      if (expandToDevice && entryObject.device_id) {
        deviceAreaId = Registry.devices.find((device) => device.id === entryObject.device_id)?.area_id;
      }

      // 1. No areaId provided.
      if (!areaId) {
        return entry.area_id === areaId && deviceAreaId === areaId;
      }

      // 2: Handle the 'undisclosed' area specifically
      if (areaId === 'undisclosed') {
        const isDeviceUndisclosed = deviceAreaId === 'undisclosed' || deviceAreaId == null;
        return entry.area_id === 'undisclosed' && isDeviceUndisclosed;
      }

      // 3: Specific area match or fallback to device if entry is undisclosed
      return entry.area_id === areaId || (entry.area_id === 'undisclosed' && deviceAreaId === areaId);
    };

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Filters entries by whether their name contains a specific subString.
   *
   * It checks different name properties based on the entry type (name, original_name, name_by_user).
   *
   * @param subString - The subString to search for in the entry's name.
   *
   * @returns This instance for chaining.
   */
  whereNameContains(subString: string): this {
    const lowered = subString.toLowerCase();
    const predicate = (entry: T) => {
      const entryObj = entry as { name?: string; original_name?: string; name_by_user?: string };

      return [entryObj.name, entryObj.original_name, entryObj.name_by_user]
        .filter((field): field is string => typeof field === 'string')
        .some((field) => field.toLowerCase().includes(lowered));
    };

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Filters entities by their domain (e.g., "light", "sensor").
   *
   * @param domain - The domain to filter by. Entries whose entity_id starts with the domain are kept.
   *
   * @returns This instance for chaining.
   */
  whereDomain(domain: string): this {
    const prefix = domain + '.';
    const predicate = (entry: T) => 'entity_id' in entry && entry.entity_id.startsWith(prefix);

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Filters entries by their floor id.
   *
   * - Entries with a **strictly** matching `floor_id` are kept.
   * - If `floorId` is undefined (or omitted), entries without a `floor_id` property are kept.
   *
   * @param [floorId] - The floor id to strictly match.
   *
   * @returns This instance for chaining.
   */
  whereFloorId(floorId?: string | null): this {
    const predicate = (entry: T) => {
      const hasFloorId = 'floor_id' in entry;

      return floorId === undefined ? !hasFloorId : hasFloorId && entry.floor_id === floorId;
    };

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Filters entries by their device id.
   *
   * - Entries with a **strictly** matching `id` or `device_id` are kept.
   * - If `deviceId` is undefined, only entries without both `id` and `device_id` are kept.
   *
   * @param [deviceId] - The device id to strictly match.
   *
   * @returns This instance for chaining.
   */
  whereDeviceId(deviceId?: string | null): this {
    const predicate = (entry: T) => {
      const hasId = 'id' in entry;
      const hasDeviceId = 'device_id' in entry;

      if (deviceId === undefined) {
        return !hasId && !hasDeviceId;
      }

      return (hasId && entry.id === deviceId) || (hasDeviceId && entry.device_id === deviceId);
    };

    this.filters.push(this.checkInversion(predicate));
    return this;
  }

  /**
   * Filters entities by their id.
   *
   * - Entities with a matching `entity_id` are kept.
   * - If `entityId` is undefined, only entries without an `entity_id` property are kept.
   *
   * @param [entityId] - The entity id to match.
   *
   * @returns This instance for chaining.
   */
  whereEntityId(entityId?: string | null): this {
    const predicate = (entry: T) =>
      entityId === undefined ? !('entity_id' in entry) : 'entity_id' in entry && entry.entity_id === entityId;

    this.filters.push(this.checkInversion(predicate));
    return this;
  }

  /**
   * Filters entries **strictly** by their `disabled_by` status.
   *
   * @param [disabledBy] - The reason the entry was disabled (e.g., "user", "integration", etc.).
   *                       Entries with a matching `disabled_by` value are kept.
   *                       If `disabledBy` is undefined, only entries without a `disabled_by` property are kept.
   *
   * @returns This instance for chaining.
   */
  whereDisabledBy(disabledBy?: EntityRegistryEntry['disabled_by'] | DeviceRegistryEntry['disabled_by']): this {
    const predicate = (entry: T) => {
      const hasDisabledBy = 'disabled_by' in entry;

      return disabledBy === undefined ? !hasDisabledBy : hasDisabledBy && entry.disabled_by === disabledBy;
    };

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Filters entities by their `hidden_by` status.
   *
   * @param [hiddenBy] - The reason the entity was hidden (e.g., "user", "integration", etc.).
   *                     Entries with a matching `hidden_by` value are included.
   *                     If undefined, only entries without a `hidden_by` property are included.
   *
   * @returns This instance for chaining.
   */
  whereHiddenBy(hiddenBy?: EntityRegistryEntry['hidden_by']): this {
    const predicate = (entry: T) => {
      const hasHiddenBy = 'hidden_by' in entry;

      return hiddenBy === undefined ? !hasHiddenBy : hasHiddenBy && entry.hidden_by === hiddenBy;
    };

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Filters out entries that are hidden.
   *
   * Optionally, it can also filter out entries that are marked as hidden in the strategy options.
   *
   * @param [applyStrategyOptions] - If true, entries marked as hidden in the strategy options are also filtered out.
   *
   * @returns This instance for chaining.
   */
  isNotHidden(applyStrategyOptions: boolean = true): this {
    const predicate = (entry: T) => {
      const isHiddenByProperty = 'hidden_by' in entry && entry.hidden_by;

      if (!applyStrategyOptions) {
        return !isHiddenByProperty;
      }

      const id = entry[this.entryIdentifier] as keyof StrategyConfig['card_options'];
      const typeConfiguration =
        this.entryIdentifier === 'area_id' ? Registry.strategyOptions.areas : Registry.strategyOptions.card_options;
      // FIXME: const typeConfiguration must be checked for a null value.
      const configuration =
        'entity_id' in entry ? Registry.getCardOptions(entry) : { ...typeConfiguration['_'], ...typeConfiguration[id] };

      const isHiddenByConfiguration = 'hidden' in configuration && configuration.hidden === true;

      return !isHiddenByProperty && !isHiddenByConfiguration;
    };

    this.filters.push(this.checkInversion(predicate));
    return this;
  }

  /**
   * Filters entries strictly by their `entity_category`.
   *
   * @param entityCategory - The desired entity_category (e.g., 'config', 'diagnostic', or null).
   *
   * @returns This instance for chaining.
   */
  whereEntityCategory(entityCategory?: EntityCategory | null): this {
    // TODO: Should this match the `this.filters.push(this.checkInversion(predicate));` pattern instead?
    const invert = this.invertNext;
    this.invertNext = false;

    const predicate = (entry: T) => {
      const category = 'entity_category' in entry ? entry.entity_category : undefined;

      return invert ? category !== entityCategory : category === entityCategory;
    };

    this.filters.push(predicate);

    return this;
  }

  /**
   * Filters entries strictly by their state.
   *
   * @param state - The desired state (e.g., 'unavailable', 'unknown').
   *
   * @returns This instance for chaining.
   */
  whereState(state: HassEntities[string]['state']): this {
    const predicate = (entry: T) => {
      if (!('entity_id' in entry)) {
        return false;
      }

      const entityState = Registry.hassStates[entry.entity_id]?.state;

      return entityState === state;
    };

    this.filters.push(this.checkInversion(predicate));

    return this;
  }

  /**
   * Sorts the entries based on the specified keys in order of priority.
   *
   * @param propertyNames - An array of property names to sort by, in order of priority.
   * @param [direction] - The sort direction: 'asc' for ascending, 'desc' for descending.
   *
   * @returns A new RegistryFilter instance with the entries sorted.
   *
   * @remarks
   * - Each property in `propertyNames` is used in order to break ties from the previous property.
   * - Special values like `null`, `undefined`, `Infinity`, and `-Infinity` are handled via `getSortPriority`.
   * - If all specified properties are equal between two entries, their order is considered equivalent (`return 0`).
   */
  orderBy(propertyNames: K[], direction: 'asc' | 'desc' = 'asc'): RegistryFilter<T> {
    const sortDirection = direction === 'asc' ? 1 : -1;

    // Sort the entries by creating a new array to avoid mutating the original.
    const sortedEntries = [...this.entries].sort((a, b) => {
      for (const name of propertyNames) {
        const propertyValueA = a[name];
        const propertyValueB = b[name];

        // If the values are equal, continue to the next property.
        if (propertyValueA === propertyValueB) continue;

        // Determine the sorting priority of the values.
        const [priorityA, comparableA] = getSortPriority(propertyValueA);
        const [priorityB, comparableB] = getSortPriority(propertyValueB);

        // Compare priorities first.
        if (priorityA !== priorityB) {
          return (priorityA - priorityB) * sortDirection;
        }

        // For the same priority, compare the values themselves.
        const result = compareValues(comparableA, comparableB, direction);
        if (result !== 0) return result;

        // The values are equal.
      }

      // The priorities and the values are equal.
      return 0;
    });

    // Create a new filter with the sorted entries.
    const newFilter = new RegistryFilter(sortedEntries);

    // Copy over existing filters.
    newFilter.filters = [...this.filters];

    return newFilter;
  }

  /**
   * Takes a specified number of entries from the beginning of the filtered results.
   *
   * @param count - The number of entries to take. If negative, defaults to 0.
   *
   * @returns This instance for chaining.
   */
  take(count: number): this {
    const safeCount = Math.max(0, count);

    this.filters.push((_, index: number) => index < safeCount);

    return this;
  }

  /**
   * Skips a specified number of entries from the beginning of the filtered results.
   *
   * @param count - The number of entries to skip. If negative, defaults to 0.
   *
   * @returns This instance for chaining.
   */
  skip(count: number): this {
    const safeCount = Math.max(0, count);

    this.filters.push((_, index: number) => index >= safeCount);

    return this;
  }

  /**
   * Applies all the accumulated filters to the entries and returns the resulting array.
   *
   * @returns An array of entries that satisfy all the filters.
   *
   * @remarks
   * - This method creates a forked (shallow-copied) RegistryFilter instance to ensure immutability.
   * - The original `entries` and `filters` arrays are not mutated or affected by this operation.
   * - This allows chainable and reusable filter logic, so you can call additional filtering methods on the original
   *   instance after calling this method.
   */
  toList(): T[] {
    const fork = new RegistryFilter(this.entries);

    fork.filters = [...this.filters];

    return fork.entries.filter((entry, index) => fork.filters.every((filter) => filter(entry, index)));
  }

  /**
   * Retrieves an array of values for a specified property from the filtered entries.
   *
   * @param propertyName - The name of the property whose values are to be retrieved.
   *
   * @returns An array of values corresponding to the specified property.
   *                               If the property does not exist in any entry, those entries will be filtered out.
   */
  getValuesByProperty(propertyName: keyof T): Array<T[keyof T]> {
    const entries = this.toList(); // Call toList to get the full entries
    return entries.map((entry) => entry[propertyName]).filter((value) => value !== undefined);
  }

  /**
   * Applies all the accumulated filters to the entries and returns the first remaining entry.
   *
   * @returns The first entry that satisfies all the filters, or undefined if no entries match.
   *
   * @remarks
   * - This method creates a forked (shallow-copied) RegistryFilter instance to ensure immutability.
   * - The original `entries` and `filters` arrays are not mutated or affected by this operation.
   * - This allows chainable and reusable filter logic, so you can call additional filtering methods on the original
   *   instance after calling this method.
   */
  first(): T | undefined {
    const fork = new RegistryFilter(this.entries);

    fork.filters = [...this.filters];

    return fork.entries.find((entry, index) => fork.filters.every((filter) => filter(entry, index)));
  }

  /**
   * Applies the filters on a forked instance and returns the single matching entry.
   *
   * @returns The single entry that satisfies all the filters, or undefined if no entries match or if multiple entries
   *          match.
   *
   * @remarks
   * - This method creates a forked (shallow-copied) RegistryFilter instance to ensure immutability.
   * - The original `entries` and `filters` arrays are not mutated or affected by this operation.
   */
  single(): T | undefined {
    const fork = new RegistryFilter(this.entries);

    fork.filters = [...this.filters];

    const result = fork.entries.filter((entry, index) => fork.filters.every((filter) => filter(entry, index)));

    if (result.length === 1) {
      return result[0];
    }

    logMessage(lvlWarn, `Expected a single element, but found ${result.length}.`);

    return undefined;
  }

  /**
   * Applies the filters on a forked instance and returns the number of matching entries.
   * The original RegistryFilter instance remains unchanged and can be reused for further filtering.
   *
   * @returns The number of entries that satisfy all the filters.
   *
   * @remarks
   * - This method creates a forked (shallow-copied) RegistryFilter instance to ensure immutability.
   * - The original `entries` and `filters` arrays are not mutated or affected by this operation.
   */
  count(): number {
    const fork = new RegistryFilter(this.entries);

    fork.filters = [...this.filters];

    return fork.entries.filter((entry, index) => fork.filters.every((filter) => filter(entry, index))).length;
  }

  /**
   * Checks the inversion flag set by {@link not} to a filter predicate and applies the inversion if necessary.
   *
   * @param predicate - The filter predicate to apply the inversion to.
   *
   * @returns The predicate with the inversion applied, or the original predicate if no
   *                                    inversion is to be applied.
   */
  private checkInversion(predicate: (entry: T) => boolean): (entry: T) => boolean {
    if (this.invertNext) {
      this.invertNext = false;

      return (entry: T) => !predicate(entry);
    }

    return predicate;
  }
}

export default RegistryFilter;
