import { useReducer, useCallback, useMemo, useRef } from 'react';
import type {
  FormConfig,
  FormState,
  FormAction,
  FormInternalState,
} from './types';

/**
 * Pure reducer for form state transitions. Handles field value/error/touched
 * updates, submission state, and full reset — providing predictable,
 * traceable state changes via explicit action types.
 */
function formReducer<T extends Record<string, unknown>>(
  state: FormInternalState<T>,
  action: FormAction<T>,
): FormInternalState<T> {
  switch (action.type) {
    case 'SET_FIELD_VALUE':
      return {
        ...state,
        values: { ...state.values, [action.name]: action.value },
        errors: { ...state.errors, [action.name]: undefined },
      };
    case 'SET_FIELD_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.name]: action.error },
      };
    case 'SET_FIELD_TOUCHED':
      return {
        ...state,
        touched: { ...state.touched, [action.name]: action.touched },
      };
    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.errors,
      };
    case 'SET_SUBMITTING':
      return {
        ...state,
        isSubmitting: action.isSubmitting,
      };
    case 'INCREMENT_SUBMIT_COUNT':
      return {
        ...state,
        submitCount: state.submitCount + 1,
      };
    case 'RESET':
      return {
        values: action.initialValues,
        errors: {},
        touched: {},
        isSubmitting: false,
        submitCount: 0,
      };
    default:
      return state;
  }
}

/**
 * Core form hook. Manages form values, validation, errors, touched state,
 * and submission. Uses useReducer for predictable complex state updates.
 *
 * @param config - Form configuration including initial values, validators, and submit handler.
 * @returns Full form state and API for managing the form.
 */
export function useForm<T extends Record<string, unknown>>(
  config: FormConfig<T>,
): FormState<T> {
  const { initialValues, validate, onSubmit, validateOn = 'submit' } = config;

  const initialValuesRef = useRef(initialValues);
  const validateRef = useRef(validate);
  const onSubmitRef = useRef(onSubmit);

  validateRef.current = validate;
  onSubmitRef.current = onSubmit;

  const [state, dispatch] = useReducer(formReducer<T>, {
    values: initialValues,
    errors: {},
    touched: {},
    isSubmitting: false,
    submitCount: 0,
  });

  const validateForm = useCallback((): Partial<Record<keyof T, string>> => {
    const validators = validateRef.current;
    if (!validators) return {};

    const errors: Partial<Record<keyof T, string>> = {};
    for (const key in validators) {
      const validator = validators[key as keyof T];
      if (validator) {
        const error = validator(state.values[key as keyof T]);
        if (error) {
          errors[key as keyof T] = error;
        }
      }
    }
    return errors;
  }, [state.values]);

  const validateField = useCallback(
    <K extends keyof T>(name: K): string | undefined => {
      const validators = validateRef.current;
      if (!validators) return undefined;
      const validator = validators[name];
      if (!validator) return undefined;
      return validator(state.values[name]);
    },
    [state.values],
  );

  const setFieldValue = useCallback(
    <K extends keyof T>(
      name: K,
      value: T[K],
      options?: { validate?: boolean },
    ): void => {
      dispatch({
        type: 'SET_FIELD_VALUE',
        name,
        value: value as T[keyof T],
      });

      if (options?.validate) {
        const validators = validateRef.current;
        if (validators) {
          const validator = validators[name];
          if (validator) {
            const error = validator(value);
            dispatch({ type: 'SET_FIELD_ERROR', name, error });
          }
        }
      }
    },
    [],
  );

  const setFieldError = useCallback(
    <K extends keyof T>(name: K, error: string | undefined): void => {
      dispatch({ type: 'SET_FIELD_ERROR', name, error });
    },
    [],
  );

  const setFieldTouched = useCallback(
    <K extends keyof T>(name: K, touched = true): void => {
      dispatch({ type: 'SET_FIELD_TOUCHED', name, touched });
    },
    [],
  );

  const reset = useCallback((): void => {
    dispatch({ type: 'RESET', initialValues: initialValuesRef.current });
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent): Promise<void> => {
      if (e) {
        e.preventDefault();
      }

      dispatch({ type: 'INCREMENT_SUBMIT_COUNT' });

      const errors = validateForm();
      dispatch({ type: 'SET_ERRORS', errors });

      if (Object.keys(errors).length > 0) {
        return;
      }

      dispatch({ type: 'SET_SUBMITTING', isSubmitting: true });
      try {
        await onSubmitRef.current(state.values);
      } finally {
        dispatch({ type: 'SET_SUBMITTING', isSubmitting: false });
      }
    },
    [validateForm, state.values],
  );

  const isDirty = useMemo(() => {
    const initial = initialValuesRef.current;
    for (const key in initial) {
      if (!Object.is(state.values[key], initial[key])) {
        return true;
      }
    }
    return false;
  }, [state.values]);

  const isValid = useMemo(() => {
    const errors = validateForm();
    return Object.keys(errors).length === 0;
  }, [validateForm]);

  return {
    values: state.values,
    errors: state.errors,
    touched: state.touched,
    isSubmitting: state.isSubmitting,
    isValid,
    isDirty,
    submitCount: state.submitCount,
    handleSubmit,
    reset,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    validateForm,
    validateField,
    validateOn,
  };
}
