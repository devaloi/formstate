import { useMemo, useCallback, useRef } from 'react';
import type { FormState, FieldState } from './types';

/**
 * Binds to a single field on the form by name. Returns the field's value,
 * error, touched state, and an inputProps object to spread onto an <input>.
 *
 * Uses a ref to hold the latest form reference so that callbacks remain
 * stable across renders (only `name` is a dependency).
 *
 * @param form - The form state returned by useForm.
 * @param name - The field name (must be a key of the form's values type).
 * @returns Field state including inputProps for binding to an input element.
 */
export function useField<
  T extends Record<string, unknown>,
  K extends keyof T & string,
>(form: FormState<T>, name: K): FieldState<T[K]> {
  const formRef = useRef(form);
  formRef.current = form;

  const value = form.values[name];
  const error = form.errors[name];
  const touched = form.touched[name] ?? false;

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.target;
      const newValue =
        target.type === 'checkbox' ? target.checked : target.value;

      if (formRef.current.validateOn === 'change') {
        formRef.current.setFieldValue(name, newValue as T[K], {
          validate: true,
        });
      } else {
        formRef.current.setFieldValue(name, newValue as T[K]);
      }
    },
    [name],
  );

  const onBlur = useCallback(() => {
    formRef.current.setFieldTouched(name, true);

    if (
      formRef.current.validateOn === 'blur' ||
      formRef.current.validateOn === 'change'
    ) {
      const fieldError = formRef.current.validateField(name);
      formRef.current.setFieldError(name, fieldError);
    }
  }, [name]);

  const inputProps = useMemo(() => {
    const isBoolean = typeof value === 'boolean';
    return {
      name,
      value: (isBoolean ? undefined : String(value ?? '')) as FieldState<
        T[K]
      >['inputProps']['value'],
      checked: (isBoolean ? (value as boolean) : undefined) as FieldState<
        T[K]
      >['inputProps']['checked'],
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
