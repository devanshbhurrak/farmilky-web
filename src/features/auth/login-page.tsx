import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { brandConfig } from '@/config/brand';
import { ApiError } from '@/lib/api-client';
import { getSafeRedirectPath } from '@/lib/redirect';
import { typedZodResolver } from '@/lib/resolver';
import { useAuth } from './auth-context';
import { loginFormSchema, type LoginFormValues } from './schemas';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const passwordId = 'login-password';

  const fromParam = searchParams.get('from');
  const nextPath = getSafeRedirectPath(fromParam, '/');
  const signupLink = fromParam ? `/signup?from=${encodeURIComponent(nextPath)}` : '/signup';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: typedZodResolver(loginFormSchema),
    defaultValues: { emailOrPhone: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);

    try {
      await login(values);
      toast.success('Welcome back!');
      navigate(nextPath, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors?.length) {
          for (const issue of err.fieldErrors) {
            const key = issue.path[0];
            if (key === 'emailOrPhone' || key === 'password') {
              setError(key, { message: issue.message });
            }
          }
        }
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in. Please try again.');
      }
    }
  }

  return (
    <section className="app-container flex min-h-[calc(100vh-8rem)] items-center justify-center py-10">
      <Card className="w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="mb-6 text-center">
          <img src="/logo.svg" alt="" aria-hidden="true" className="mx-auto mb-3 h-11 w-11" />
          <h1 className="font-display text-2xl font-bold text-[#2e5a38]">Sign in to {brandConfig.name}</h1>
          <p className="mt-1.5 text-sm text-[#5f6b63]">
            Use your registered mobile number or email address.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm font-medium text-[#b91c1c]"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField
            label="Phone number or email"
            error={errors.emailOrPhone?.message}
            required
          >
            <Input
              type="text"
              autoComplete="username"
              placeholder="e.g. 9876543210"
              {...register('emailOrPhone')}
            />
          </FormField>

          <FormField label="Password" htmlFor={passwordId} error={errors.password?.message} required>
            <div className="relative">
              <Input
                id={passwordId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                hasError={Boolean(errors.password)}
                className="pr-11"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#5f6b63] hover:bg-[#f1eae0] hover:text-[#1c241e]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </FormField>

          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Sign In
          </Button>
        </form>

        <div className="mt-6 space-y-2 text-center text-sm text-[#5f6b63]">
          <p>
            Need help accessing your account?{' '}
            <Link to="/contact" className="font-semibold text-[#2e5a38] underline-offset-4 hover:underline">
              Contact support
            </Link>
          </p>
          <p>
            New to {brandConfig.name}?{' '}
            <Link to={signupLink} className="font-semibold text-[#9a4200] underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </Card>
    </section>
  );
}
