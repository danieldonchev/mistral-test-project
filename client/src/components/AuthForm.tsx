import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginSchema, registerSchema } from '../lib/validation';

interface AuthFormProps {
  mode: 'login' | 'register';
}

interface FormErrors {
  email?: string;
  password?: string;
  form?: string;
}

export function AuthForm({ mode }: AuthFormProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const isLogin = mode === 'login';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const schema = isLogin ? loginSchema : registerSchema;
    const result = schema.safeParse({ email, password });

    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      if (isLogin) {
        await login(result.data.email, result.data.password);
      } else {
        await register(result.data.email, result.data.password);
      }
      navigate('/tasks', { replace: true });
    } catch (error: unknown) {
      setErrors({
        form: error instanceof Error ? error.message : 'Authentication failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-8">
      <section className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          {isLogin ? 'Log in' : 'Create an account'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isLogin ? 'Welcome back.' : 'Register to start managing tasks.'}
        </p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          {errors.form !== undefined ? (
            <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
              {errors.form}
            </p>
          ) : null}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-800">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={errors.email !== undefined}
              aria-describedby={errors.email !== undefined ? 'email-error' : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            />
            {errors.email !== undefined ? (
              <p id="email-error" className="mt-1 text-sm text-red-700">
                {errors.email}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={errors.password !== undefined}
              aria-describedby={errors.password !== undefined ? 'password-error' : undefined}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            />
            {errors.password !== undefined ? (
              <p id="password-error" className="mt-1 text-sm text-red-700">
                {errors.password}
              </p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Please wait…' : isLogin ? 'Log in' : 'Register'}
          </button>
        </form>
        <p className="mt-4 text-sm text-slate-600">
          {isLogin ? 'Need an account?' : 'Already have an account?'}{' '}
          <Link
            to={isLogin ? '/register' : '/login'}
            className="font-medium text-blue-700 underline"
          >
            {isLogin ? 'Register' : 'Log in'}
          </Link>
        </p>
      </section>
    </main>
  );
}
