/**
 * A validator function takes a value and returns an error message string
 * if invalid, or undefined if valid.
 */
export type ValidatorFn<T = unknown> = (value: T) => string | undefined;

/**
 * Configuration for useForm. Generic over the shape of form values.
 */
export interface FormConfig<T extends Record<string, unknown>> {
  /** Starting values for the form. Defines the type shape. */
  initialValues: T;

  /** Per-field validator functions, keyed by field name. */
  validate?: {
    [K in keyof T]?: ValidatorFn<T[K]>;
  };

  /**
   * Called on successful submission (after validation passes).
   * May be async — the form tracks isSubmitting state.
   */
  onSubmit: (values: T) => Promise<void> | void;

  /** When to run validation. Defaults to 'submit'. */
  validateOn?: 'submit' | 'blur' | 'change';
}

/**
 * The full state and API returned by useForm.
 */
export interface FormState<T extends Record<string, unknown>> {
  /** Current form values. */
  values: T;

  /** Per-field error messages. Undefined means no error. */
  errors: Partial<Record<keyof T, string>>;

  /** Per-field touched state. True after a field has been blurred. */
  touched: Partial<Record<keyof T, boolean>>;

  /** True while the onSubmit handler is executing. */
  isSubmitting: boolean;

  /** True if all validators pass. */
  isValid: boolean;

  /** True if any value differs from initialValues. */
  isDirty: boolean;

  /** Number of times the form has been submitted. */
  submitCount: number;

  /** Submit the form: runs validation, then calls onSubmit if valid. */
  handleSubmit: (e?: React.FormEvent) => Promise<void>;

  /** Reset form to initialValues, clearing errors and touched state. */
  reset: () => void;

  /** Update a single field's value. Clears that field's error. */
  setFieldValue: <K extends keyof T>(name: K, value: T[K]) => void;

  /**
   * Update a single field's value and immediately validate it with the new value.
   * Used internally by useField when validateOn is 'change'.
   */
  setFieldValueAndValidate: <K extends keyof T>(name: K, value: T[K]) => void;

  /** Manually set an error on a field. */
  setFieldError: <K extends keyof T>(name: K, error: string | undefined) => void;

  /** Mark a field as touched. */
  setFieldTouched: <K extends keyof T>(name: K, touched?: boolean) => void;

  /** Run all validators and return errors. */
  validateForm: () => Partial<Record<keyof T, string>>;

  /** Run a single field's validator. */
  validateField: <K extends keyof T>(name: K) => string | undefined;

  /** The validate-on mode for this form. */
  validateOn: 'submit' | 'blur' | 'change';
}

/**
 * The state and inputProps for a single field, returned by useField.
 */
export interface FieldState<V = unknown> {
  /** Current value of the field. */
  value: V;

  /** Error message, if any. */
  error: string | undefined;

  /** Whether this field has been blurred. */
  touched: boolean;

  /** Spread onto an <input> element to bind the field. */
  inputProps: {
    name: string;
    value: V extends boolean ? undefined : string;
    checked: V extends boolean ? boolean : undefined;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur: () => void;
  };
}

/**
 * A single entry in a field array, with a stable key for React reconciliation.
 */
export interface FieldArrayEntry<V = unknown> {
  /** Stable key for React's key prop. */
  key: string;

  /** The value of this array entry. */
  value: V;

  /** Spread onto an <input> element. */
  inputProps: {
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur: () => void;
  };
}

/**
 * The state and operations for a dynamic field array, returned by useFieldArray.
 */
export interface FieldArrayState<V = unknown> {
  /** Array entries with stable keys and inputProps. */
  fields: FieldArrayEntry<V>[];

  /** Add a value to the end of the array. */
  append: (value: V) => void;

  /** Remove the entry at the given index. */
  remove: (index: number) => void;

  /** Swap two entries by index. */
  swap: (indexA: number, indexB: number) => void;

  /** Move an entry from one index to another. */
  move: (from: number, to: number) => void;
}

/**
 * Internal action types for the form reducer.
 */
export type FormAction<T extends Record<string, unknown>> =
  | { type: 'SET_FIELD_VALUE'; name: keyof T; value: T[keyof T] }
  | { type: 'SET_FIELD_ERROR'; name: keyof T; error: string | undefined }
  | { type: 'SET_FIELD_TOUCHED'; name: keyof T; touched: boolean }
  | { type: 'SET_ERRORS'; errors: Partial<Record<keyof T, string>> }
  | { type: 'SET_SUBMITTING'; isSubmitting: boolean }
  | { type: 'INCREMENT_SUBMIT_COUNT' }
  | { type: 'RESET'; initialValues: T };

/**
 * Internal state shape used by the form reducer.
 */
export interface FormInternalState<T extends Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  submitCount: number;
}
