import { resolvePath } from './accessor';

/**
 * A JSON-safe test against a row: `{ accessor, equals }`, `{ accessor, not }`,
 * `{ accessor, in: [] }` or `{ accessor, truthy: true }`. With only an `accessor` it tests whether
 * the value is truthy.
 *
 * Conditions keep per-row decisions inside the schema (which rows can expand, which action is
 * enabled) so a saved view, an agent or the Figma generator can read them without running code.
 */
export type Condition = {
  /** Dot path into the row. */
  accessor: string;
  equals?: unknown;
  not?: unknown;
  in?: unknown[];
  truthy?: boolean;
};

/** `true` when there is no condition. */
export const evaluateCondition = (condition: Condition | undefined, row: unknown): boolean => {
  if (!condition) return true;
  const value = resolvePath(row, condition.accessor);
  if (condition.truthy !== undefined) return Boolean(value) === condition.truthy;
  if (condition.equals !== undefined) return value === condition.equals;
  if (condition.not !== undefined) return value !== condition.not;
  if (condition.in !== undefined) return condition.in.includes(value);
  return Boolean(value);
};
