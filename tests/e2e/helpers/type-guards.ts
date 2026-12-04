/**
 * Determines whether a value is a non-null object that is not an array.
 *
 * @param value - Value to inspect.
 * @returns True when the value is a record.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
