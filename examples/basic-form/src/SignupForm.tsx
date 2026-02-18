import { useForm, useField, useFieldArray, validators } from 'formstate';

export function SignupForm() {
  const form = useForm({
    initialValues: {
      email: '',
      password: '',
      tags: [''],
    },
    validate: {
      email: validators.compose(validators.required(), validators.email()),
      password: validators.compose(
        validators.required(),
        validators.minLength(8, 'Password must be at least 8 characters'),
      ),
    },
    onSubmit: async (values) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      alert(`Signed up with: ${JSON.stringify(values, null, 2)}`);
    },
  });

  const email = useField(form, 'email');
  const password = useField(form, 'password');
  const tags = useFieldArray(form, 'tags');

  return (
    <div style={{ maxWidth: 400, margin: '2rem auto', fontFamily: 'system-ui' }}>
      <h1>Sign Up</h1>
      <form onSubmit={form.handleSubmit}>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="email">Email</label>
          <br />
          <input id="email" type="email" {...email.inputProps} />
          {email.touched && email.error && (
            <div style={{ color: 'red', fontSize: '0.85rem' }}>{email.error}</div>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="password">Password</label>
          <br />
          <input id="password" type="password" {...password.inputProps} />
          {password.touched && password.error && (
            <div style={{ color: 'red', fontSize: '0.85rem' }}>{password.error}</div>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label>Tags</label>
          {tags.fields.map((field, i) => (
            <div key={field.key} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <input {...field.inputProps} placeholder={`Tag ${i + 1}`} />
              <button type="button" onClick={() => tags.remove(i)}>
                &times;
              </button>
            </div>
          ))}
          <button type="button" onClick={() => tags.append('')}>
            Add tag
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button type="submit" disabled={form.isSubmitting}>
            {form.isSubmitting ? 'Submitting...' : 'Sign Up'}
          </button>
          <button type="button" onClick={form.reset}>
            Reset
          </button>
        </div>

        {form.submitCount > 0 && !form.isValid && (
          <div style={{ color: 'red', marginTop: '0.5rem', fontSize: '0.85rem' }}>
            Please fix the errors above.
          </div>
        )}
      </form>
    </div>
  );
}
