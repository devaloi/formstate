import { useMemo, useCallback } from 'react';
import type { FormState, FieldState } from './types';

/**
 * Binds to a single field on the form by name. Returns the field's value,
 * error, touched state, and an inputProps object to spread onto an <input>.
 *
 * @param form - The form state returned by useForm.
 * @param name - The field name (must be a key of the form's values type).
 * @returns Field state including inputProps for binding to an input element.
 */
export function useField<
  T extends Record<string, unknown>,
  K extends keyof T & string,
>(form: FormState<T>, name: K): FieldState<T[K]> {
  const value = form.values[name];
  const error = form.errors[name];
  const touched = form.touched[name] ?? false;

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.target;
      const newValue =
        target.type === 'checkbox' ? target.checked : target.value;
      form.setFieldValue(name, newValue as T[K]);

      if (form.validateOn === 'change') {
        const fieldError = form.validateField(name);
        if (fieldError) {
          form.setFieldError(name, fieldError);
        }
      }
    },
    [form, name],
  );

  const onBlur = useCallback(() => {
    form.setFieldTouched(name, true);

    if (form.validateOn === 'blur' || form.validateOn === 'change') {
      const fieldError = form.validateField(name);
      if (fieldError) {
        form.setFieldError(name, fieldError);
      }
    }
  }, [form, name]);

  const inputProps = useMemo(() => {
    const isBoolean = typeof value === 'boolean';
    return {
      name,
      value: (isBoolean ? undefined : String(value ?? '')) as FieldState<T[K]>['inputProps']['value'],
      checked: (isBoolean ? (value as boolean) : undefined) as FieldState<T[K]>['inputProps']['checked'],
      onChange,
      onBlur,
    };
  }, [name, value, onChange, onBlur]);

  return useMemo(
    () => ({
      value,
      error,
      touched,
      inputProps,
    }),
    [value, error, touched, inputProps],
  );
}
