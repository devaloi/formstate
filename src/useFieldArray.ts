import { useMemo, useCallback, useRef } from 'react';
import type { FormState, FieldArrayState, FieldArrayEntry } from './types';

let globalKeyCounter = 0;

function generateKey(): string {
  globalKeyCounter += 1;
  return `field_${globalKeyCounter}`;
}

/**
 * Manages a dynamic array of fields within a form. Provides operations
 * to append, remove, swap, and move entries, each with a stable key
 * for React reconciliation.
 *
 * @param form - The form state returned by useForm.
 * @param name - The field name that holds an array value.
 * @returns Field array state including entries with inputProps and mutation methods.
 */
export function useFieldArray<
  T extends Record<string, unknown>,
  K extends keyof T & string,
>(form: FormState<T>, name: K): FieldArrayState<T[K] extends Array<infer U> ? U : never> {
  type ItemType = T[K] extends Array<infer U> ? U : never;

  const values = form.values[name] as ItemType[];
  const keysRef = useRef<string[]>([]);

  // Synchronize keys array with values length
  if (keysRef.current.length < values.length) {
    while (keysRef.current.length < values.length) {
      keysRef.current.push(generateKey());
    }
  } else if (keysRef.current.length > values.length) {
    keysRef.current = keysRef.current.slice(0, values.length);
  }

  const append = useCallback(
    (value: ItemType): void => {
      const currentValues = form.values[name] as ItemType[];
      const newValues = [...currentValues, value];
      keysRef.current = [...keysRef.current, generateKey()];
      form.setFieldValue(name, newValues as T[K]);
    },
    [form, name],
  );

  const remove = useCallback(
    (index: number): void => {
      const currentValues = form.values[name] as ItemType[];
      const newValues = currentValues.filter((_, i) => i !== index);
      keysRef.current = keysRef.current.filter((_, i) => i !== index);
      form.setFieldValue(name, newValues as T[K]);
    },
    [form, name],
  );

  const swap = useCallback(
    (indexA: number, indexB: number): void => {
      const currentValues = form.values[name] as ItemType[];
      const newValues = [...currentValues];
      const newKeys = [...keysRef.current];

      [newValues[indexA], newValues[indexB]] = [newValues[indexB], newValues[indexA]];
      [newKeys[indexA], newKeys[indexB]] = [newKeys[indexB], newKeys[indexA]];

      keysRef.current = newKeys;
      form.setFieldValue(name, newValues as T[K]);
    },
    [form, name],
  );

  const move = useCallback(
    (from: number, to: number): void => {
      const currentValues = form.values[name] as ItemType[];
      const newValues = [...currentValues];
      const newKeys = [...keysRef.current];

      const [movedValue] = newValues.splice(from, 1);
      newValues.splice(to, 0, movedValue);

      const [movedKey] = newKeys.splice(from, 1);
      newKeys.splice(to, 0, movedKey);

      keysRef.current = newKeys;
      form.setFieldValue(name, newValues as T[K]);
    },
    [form, name],
  );

  const fields: FieldArrayEntry<ItemType>[] = useMemo(
    () =>
      values.map((value, index) => ({
        key: keysRef.current[index],
        value,
        inputProps: {
          name: `${name}[${index}]`,
          value: String(value ?? ''),
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            const currentValues = form.values[name] as ItemType[];
            const newValues = [...currentValues];
            newValues[index] = e.target.value as ItemType;
            form.setFieldValue(name, newValues as T[K]);
          },
          onBlur: () => {
            form.setFieldTouched(name, true);
          },
        },
      })),
    [values, name, form],
  );

  return { fields, append, remove, swap, move };
}
