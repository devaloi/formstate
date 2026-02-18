import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useForm } from '../src/useForm';
import type { FormConfig } from '../src/types';

interface TestValues {
  email: string;
  password: string;
}

function createConfig(
  overrides: Partial<FormConfig<TestValues>> = {},
): FormConfig<TestValues> {
  return {
    initialValues: { email: '', password: '' },
    onSubmit: vi.fn(),
    ...overrides,
  };
}

describe('useForm', () => {
  describe('initial state', () => {
    it('returns initial values', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            initialValues: { email: 'a@b.com', password: 'secret' },
          }),
        ),
      );

      expect(result.current.values).toEqual({
        email: 'a@b.com',
        password: 'secret',
      });
    });

    it('starts with empty errors', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.errors).toEqual({});
    });

    it('starts with empty touched', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.touched).toEqual({});
    });

    it('starts with isSubmitting false', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.isSubmitting).toBe(false);
    });

    it('starts with submitCount 0', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.submitCount).toBe(0);
    });

    it('starts not dirty', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.isDirty).toBe(false);
    });

    it('starts valid when no validators provided', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.isValid).toBe(true);
    });

    it('defaults validateOn to submit', () => {
      const { result } = renderHook(() => useForm(createConfig()));
      expect(result.current.validateOn).toBe('submit');
    });
  });

  describe('setFieldValue', () => {
    it('updates a field value', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldValue('email', 'test@example.com');
      });

      expect(result.current.values.email).toBe('test@example.com');
    });

    it('clears the error for the updated field', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
            },
          }),
        ),
      );

      // Submit to trigger validation and produce an error
      act(() => {
        result.current.handleSubmit();
      });
      expect(result.current.errors.email).toBe('Required');

      // Setting a value clears the error
      act(() => {
        result.current.setFieldValue('email', 'test@example.com');
      });
      expect(result.current.errors.email).toBeUndefined();
    });

    it('marks the form as dirty', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldValue('email', 'changed');
      });

      expect(result.current.isDirty).toBe(true);
    });
  });

  describe('setFieldError', () => {
    it('sets a field error', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldError('email', 'Custom error');
      });

      expect(result.current.errors.email).toBe('Custom error');
    });

    it('clears a field error when set to undefined', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldError('email', 'Error');
      });
      act(() => {
        result.current.setFieldError('email', undefined);
      });

      expect(result.current.errors.email).toBeUndefined();
    });
  });

  describe('setFieldTouched', () => {
    it('marks a field as touched', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldTouched('email', true);
      });

      expect(result.current.touched.email).toBe(true);
    });
  });

  describe('handleSubmit', () => {
    it('calls onSubmit when validation passes', async () => {
      const onSubmit = vi.fn();
      const { result } = renderHook(() => useForm(createConfig({ onSubmit })));

      await act(async () => {
        await result.current.handleSubmit();
      });

      expect(onSubmit).toHaveBeenCalledWith({ email: '', password: '' });
    });

    it('does not call onSubmit when validation fails', async () => {
      const onSubmit = vi.fn();
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            onSubmit,
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
            },
          }),
        ),
      );

      await act(async () => {
        await result.current.handleSubmit();
      });

      expect(onSubmit).not.toHaveBeenCalled();
      expect(result.current.errors.email).toBe('Required');
    });

    it('increments submitCount on each submit', async () => {
      const { result } = renderHook(() => useForm(createConfig()));

      await act(async () => {
        await result.current.handleSubmit();
      });
      expect(result.current.submitCount).toBe(1);

      await act(async () => {
        await result.current.handleSubmit();
      });
      expect(result.current.submitCount).toBe(2);
    });

    it('prevents default on form event', async () => {
      const { result } = renderHook(() => useForm(createConfig()));
      const preventDefault = vi.fn();

      await act(async () => {
        await result.current.handleSubmit({
          preventDefault,
        } as unknown as React.FormEvent);
      });

      expect(preventDefault).toHaveBeenCalled();
    });

    it('tracks isSubmitting during async onSubmit', async () => {
      let resolveSubmit: () => void;
      const submitPromise = new Promise<void>((resolve) => {
        resolveSubmit = resolve;
      });

      const { result } = renderHook(() =>
        useForm(
          createConfig({
            onSubmit: () => submitPromise,
          }),
        ),
      );

      let submitDone: Promise<void> | undefined;
      act(() => {
        submitDone = result.current.handleSubmit();
      });

      // isSubmitting is true while awaiting
      expect(result.current.isSubmitting).toBe(true);

      await act(async () => {
        resolveSubmit();
        if (submitDone) await submitDone;
      });

      expect(result.current.isSubmitting).toBe(false);
    });

    it('sets isSubmitting to false even if onSubmit throws', async () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            onSubmit: () => Promise.reject(new Error('fail')),
          }),
        ),
      );

      await act(async () => {
        await result.current.handleSubmit().catch(() => {
          // expected
        });
      });

      expect(result.current.isSubmitting).toBe(false);
    });
  });

  describe('reset', () => {
    it('restores values to initial', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldValue('email', 'changed');
      });
      act(() => {
        result.current.reset();
      });

      expect(result.current.values).toEqual({ email: '', password: '' });
    });

    it('clears errors and touched', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldError('email', 'Error');
        result.current.setFieldTouched('email', true);
      });
      act(() => {
        result.current.reset();
      });

      expect(result.current.errors).toEqual({});
      expect(result.current.touched).toEqual({});
    });

    it('resets isDirty to false', () => {
      const { result } = renderHook(() => useForm(createConfig()));

      act(() => {
        result.current.setFieldValue('email', 'changed');
      });
      expect(result.current.isDirty).toBe(true);

      act(() => {
        result.current.reset();
      });
      expect(result.current.isDirty).toBe(false);
    });

    it('resets submitCount to 0', async () => {
      const { result } = renderHook(() => useForm(createConfig()));

      await act(async () => {
        await result.current.handleSubmit();
      });
      expect(result.current.submitCount).toBe(1);

      act(() => {
        result.current.reset();
      });
      expect(result.current.submitCount).toBe(0);
    });
  });

  describe('validateForm', () => {
    it('returns errors for invalid fields', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
              password: (v) => (v.length < 8 ? 'Too short' : undefined),
            },
          }),
        ),
      );

      const errors = result.current.validateForm();
      expect(errors).toEqual({ email: 'Required', password: 'Too short' });
    });

    it('returns empty object when all valid', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            initialValues: { email: 'a@b.com', password: 'longpassword' },
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
              password: (v) => (v.length < 8 ? 'Too short' : undefined),
            },
          }),
        ),
      );

      const errors = result.current.validateForm();
      expect(errors).toEqual({});
    });
  });

  describe('validateField', () => {
    it('validates a single field', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
            },
          }),
        ),
      );

      expect(result.current.validateField('email')).toBe('Required');
      expect(result.current.validateField('password')).toBeUndefined();
    });
  });

  describe('isValid', () => {
    it('is false when validators fail', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
            },
          }),
        ),
      );

      expect(result.current.isValid).toBe(false);
    });

    it('becomes true when field values satisfy validators', () => {
      const { result } = renderHook(() =>
        useForm(
          createConfig({
            validate: {
              email: (v) => (v === '' ? 'Required' : undefined),
            },
          }),
        ),
      );

      act(() => {
        result.current.setFieldValue('email', 'test@example.com');
      });

      expect(result.current.isValid).toBe(true);
    });
  });
});
