import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useForm } from '../src/useForm';
import { useFieldArray } from '../src/useFieldArray';

interface TestValues {
  tags: string[];
}

function useTestFieldArray() {
  const form = useForm<TestValues>({
    initialValues: { tags: ['react', 'typescript'] },
    onSubmit: vi.fn(),
  });
  const fieldArray = useFieldArray(form, 'tags');
  return { form, fieldArray };
}

describe('useFieldArray', () => {
  describe('initial state', () => {
    it('returns fields matching initial array', () => {
      const { result } = renderHook(() => useTestFieldArray());
      expect(result.current.fieldArray.fields).toHaveLength(2);
      expect(result.current.fieldArray.fields[0].value).toBe('react');
      expect(result.current.fieldArray.fields[1].value).toBe('typescript');
    });

    it('each field has a stable key', () => {
      const { result } = renderHook(() => useTestFieldArray());
      const keys = result.current.fieldArray.fields.map((f) => f.key);
      expect(keys[0]).toBeTruthy();
      expect(keys[1]).toBeTruthy();
      expect(keys[0]).not.toBe(keys[1]);
    });

    it('each field has inputProps with name, value, onChange, onBlur', () => {
      const { result } = renderHook(() => useTestFieldArray());
      const { inputProps } = result.current.fieldArray.fields[0];

      expect(inputProps.name).toBe('tags[0]');
      expect(inputProps.value).toBe('react');
      expect(typeof inputProps.onChange).toBe('function');
      expect(typeof inputProps.onBlur).toBe('function');
    });
  });

  describe('append', () => {
    it('adds a new entry to the end', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.append('vue');
      });

      expect(result.current.fieldArray.fields).toHaveLength(3);
      expect(result.current.fieldArray.fields[2].value).toBe('vue');
    });

    it('new entry gets a unique key', () => {
      const { result } = renderHook(() => useTestFieldArray());
      const keysBefore = result.current.fieldArray.fields.map((f) => f.key);

      act(() => {
        result.current.fieldArray.append('vue');
      });

      const newKey = result.current.fieldArray.fields[2].key;
      expect(keysBefore).not.toContain(newKey);
    });
  });

  describe('remove', () => {
    it('removes the entry at the given index', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.remove(0);
      });

      expect(result.current.fieldArray.fields).toHaveLength(1);
      expect(result.current.fieldArray.fields[0].value).toBe('typescript');
    });

    it('preserves keys of remaining entries', () => {
      const { result } = renderHook(() => useTestFieldArray());
      const secondKey = result.current.fieldArray.fields[1].key;

      act(() => {
        result.current.fieldArray.remove(0);
      });

      expect(result.current.fieldArray.fields[0].key).toBe(secondKey);
    });
  });

  describe('swap', () => {
    it('swaps two entries by index', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.swap(0, 1);
      });

      expect(result.current.fieldArray.fields[0].value).toBe('typescript');
      expect(result.current.fieldArray.fields[1].value).toBe('react');
    });

    it('preserves keys when swapping', () => {
      const { result } = renderHook(() => useTestFieldArray());
      const key0 = result.current.fieldArray.fields[0].key;
      const key1 = result.current.fieldArray.fields[1].key;

      act(() => {
        result.current.fieldArray.swap(0, 1);
      });

      expect(result.current.fieldArray.fields[0].key).toBe(key1);
      expect(result.current.fieldArray.fields[1].key).toBe(key0);
    });
  });

  describe('move', () => {
    it('moves an entry from one index to another', () => {
      const { result } = renderHook(() => {
        const form = useForm<TestValues>({
          initialValues: { tags: ['a', 'b', 'c'] },
          onSubmit: vi.fn(),
        });
        return useFieldArray(form, 'tags');
      });

      act(() => {
        result.current.move(0, 2);
      });

      expect(result.current.fields.map((f) => f.value)).toEqual([
        'b',
        'c',
        'a',
      ]);
    });

    it('preserves keys when moving', () => {
      const { result } = renderHook(() => {
        const form = useForm<TestValues>({
          initialValues: { tags: ['a', 'b', 'c'] },
          onSubmit: vi.fn(),
        });
        return useFieldArray(form, 'tags');
      });

      const keys = result.current.fields.map((f) => f.key);

      act(() => {
        result.current.move(0, 2);
      });

      const newKeys = result.current.fields.map((f) => f.key);
      expect(newKeys).toEqual([keys[1], keys[2], keys[0]]);
    });
  });

  describe('inputProps onChange', () => {
    it('updates the value at the correct index', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.fields[0].inputProps.onChange({
          target: { value: 'updated' },
        } as React.ChangeEvent<HTMLInputElement>);
      });

      expect(result.current.form.values.tags[0]).toBe('updated');
    });
  });

  describe('inputProps onBlur', () => {
    it('marks the field array as touched', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.fields[0].inputProps.onBlur();
      });

      expect(result.current.form.touched.tags).toBe(true);
    });
  });

  describe('integration with form values', () => {
    it('updates form values when array is modified', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.append('new');
      });

      expect(result.current.form.values.tags).toEqual([
        'react',
        'typescript',
        'new',
      ]);
    });

    it('marks form as dirty when array changes', () => {
      const { result } = renderHook(() => useTestFieldArray());

      act(() => {
        result.current.fieldArray.remove(0);
      });

      expect(result.current.form.isDirty).toBe(true);
    });
  });
});
