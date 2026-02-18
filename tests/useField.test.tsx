import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useForm } from '../src/useForm';
import { useField } from '../src/useField';
import type { FormState } from '../src/types';

interface TestValues {
  name: string;
  agree: boolean;
}

function useTestField(fieldName: keyof TestValues & string) {
  const form = useForm<TestValues>({
    initialValues: { name: '', agree: false },
    validate: {
      name: (v) => (v === '' ? 'Name is required' : undefined),
    },
    onSubmit: vi.fn(),
  });
  const field = useField(form, fieldName);
  return { form, field };
}

describe('useField', () => {
  describe('initial state', () => {
    it('returns the initial value', () => {
      const { result } = renderHook(() => useTestField('name'));
      expect(result.current.field.value).toBe('');
    });

    it('has no error initially', () => {
      const { result } = renderHook(() => useTestField('name'));
      expect(result.current.field.error).toBeUndefined();
    });

    it('is not touched initially', () => {
      const { result } = renderHook(() => useTestField('name'));
      expect(result.current.field.touched).toBe(false);
    });
  });

  describe('inputProps', () => {
    it('includes name, value, onChange, and onBlur', () => {
      const { result } = renderHook(() => useTestField('name'));
      const { inputProps } = result.current.field;

      expect(inputProps.name).toBe('name');
      expect(inputProps.value).toBe('');
      expect(typeof inputProps.onChange).toBe('function');
      expect(typeof inputProps.onBlur).toBe('function');
    });

    it('provides checked for boolean fields, not value', () => {
      const { result } = renderHook(() => useTestField('agree'));
      const { inputProps } = result.current.field;

      expect(inputProps.checked).toBe(false);
      expect(inputProps.value).toBeUndefined();
    });

    it('can be spread onto an input element', () => {
      function TestComponent() {
        const form = useForm<TestValues>({
          initialValues: { name: 'hello', agree: false },
          onSubmit: vi.fn(),
        });
        const field = useField(form, 'name');
        return <input data-testid="input" {...field.inputProps} />;
      }

      render(<TestComponent />);
      const input = screen.getByTestId('input') as HTMLInputElement;

      expect(input.name).toBe('name');
      expect(input.value).toBe('hello');
    });
  });

  describe('onChange', () => {
    it('updates the field value via form', () => {
      const { result } = renderHook(() => useTestField('name'));

      act(() => {
        result.current.field.inputProps.onChange({
          target: { value: 'Alice', type: 'text' },
        } as React.ChangeEvent<HTMLInputElement>);
      });

      expect(result.current.field.value).toBe('Alice');
    });

    it('handles checkbox inputs', () => {
      const { result } = renderHook(() => useTestField('agree'));

      act(() => {
        result.current.field.inputProps.onChange({
          target: { checked: true, type: 'checkbox' },
        } as React.ChangeEvent<HTMLInputElement>);
      });

      expect(result.current.field.value).toBe(true);
    });
  });

  describe('onBlur', () => {
    it('marks the field as touched', () => {
      const { result } = renderHook(() => useTestField('name'));

      act(() => {
        result.current.field.inputProps.onBlur();
      });

      expect(result.current.field.touched).toBe(true);
    });
  });

  describe('error display after touched', () => {
    it('shows error from form state', () => {
      const { result } = renderHook(() => useTestField('name'));

      // Trigger validation via form submit
      act(() => {
        result.current.form.handleSubmit();
      });

      expect(result.current.field.error).toBe('Name is required');
    });
  });

  describe('validateOn modes', () => {
    it('validates on blur when validateOn is blur', () => {
      function useBlurField() {
        const form = useForm<TestValues>({
          initialValues: { name: '', agree: false },
          validate: {
            name: (v) => (v === '' ? 'Required' : undefined),
          },
          onSubmit: vi.fn(),
          validateOn: 'blur',
        });
        return { form, field: useField(form, 'name') };
      }

      const { result } = renderHook(() => useBlurField());

      act(() => {
        result.current.field.inputProps.onBlur();
      });

      expect(result.current.form.errors.name).toBe('Required');
    });

    it('validates on change when validateOn is change', () => {
      function useChangeField() {
        const form = useForm<TestValues>({
          initialValues: { name: 'initial', agree: false },
          validate: {
            name: (v) => (v === '' ? 'Required' : undefined),
          },
          onSubmit: vi.fn(),
          validateOn: 'change',
        });
        return { form, field: useField(form, 'name') };
      }

      const { result } = renderHook(() => useChangeField());

      act(() => {
        result.current.field.inputProps.onChange({
          target: { value: '', type: 'text' },
        } as React.ChangeEvent<HTMLInputElement>);
      });

      expect(result.current.form.errors.name).toBe('Required');
    });
  });

  describe('integration with rendered component', () => {
    it('updates displayed value on user input', () => {
      function TestForm() {
        const form = useForm<TestValues>({
          initialValues: { name: '', agree: false },
          onSubmit: vi.fn(),
        });
        const name = useField(form, 'name');
        return (
          <div>
            <input data-testid="name" {...name.inputProps} />
            <span data-testid="value">{name.value}</span>
          </div>
        );
      }

      render(<TestForm />);
      const input = screen.getByTestId('name') as HTMLInputElement;

      fireEvent.change(input, { target: { value: 'Bob' } });
      expect(screen.getByTestId('value').textContent).toBe('Bob');
    });

    it('shows error after form submission with invalid data', async () => {
      function TestForm() {
        const form = useForm<TestValues>({
          initialValues: { name: '', agree: false },
          validate: {
            name: (v) => (v === '' ? 'Name is required' : undefined),
          },
          onSubmit: vi.fn(),
        });
        const name = useField(form, 'name');
        return (
          <form onSubmit={form.handleSubmit}>
            <input data-testid="name" {...name.inputProps} />
            {name.error && <span data-testid="error">{name.error}</span>}
            <button type="submit">Submit</button>
          </form>
        );
      }

      render(<TestForm />);
      fireEvent.submit(screen.getByRole('button'));

      expect(await screen.findByTestId('error')).toHaveTextContent('Name is required');
    });
  });
});
