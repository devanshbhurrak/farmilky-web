import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Eye, EyeOff } from 'lucide-react';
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
import { checkPasswordRules, signupFormSchema, type SignupFormValues } from './schemas';

export function SignupPage() {
  const { register: registerCustomer } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const passwordId = 'signup-password';

  const fromParam = searchParams.get('from');
  const nextPath = getSafeRedirectPath(fromParam, '/');
  const loginLink = fromParam ? `/login?from=${encodeURIComponent(nextPath)}` : '/login';

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: typedZodResolver(signupFormSchema),
    defaultValues: { name: '', phone: '', email: '', password: '' },
  });

  const passwordValue = useWatch({ control, name: 'password', defaultValue: '' }) ?? '';
  const rules = checkPasswordRules(passwordValue);

  async function onSubmit(values: SignupFormValues) {
    setFormError(null);

    try {
      await registerCustomer(values);
      toast.success('Your account is ready!');
      navigate(nextPath, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          const lower = err.message.toLowerCase();
          if (lower.includes('phone')) {
            setError('phone', { message: err.message });
          } else if (lower.includes('email')) {
            setError('email', { message: err.message });
          }
        } else if (err.fieldErrors?.length) {
          for (const issue of err.fieldErrors) {
            const key = issue.path[0];
            if (key === 'name' || key === 'phone' || key === 'email' || key === 'password') {
              setError(key, { message: issue.message });
            }
          }
        }
        setFormError(err.message);
      } else {
        setFormError('Unable to create your account. Please try again.');
      }
    }
  }

  return (
    <section className="app-container flex min-h-[calc(100vh-8rem)] items-center justify-center py-10">
      <Card className="w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="mb-6 text-center">
          <img src="/logo.svg" alt="" aria-hidden="true" className="mx-auto mb-3 h-11 w-11" />
          <h1 className="font-display text-2xl font-bold text-[#2e5a38]">Create your account</h1>
          <p className="mt-1.5 text-sm text-[#5f6b63]">
            Sign up with your mobile number to start ordering fresh dairy.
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
          <FormField label="Full name" error={errors.name?.message} required>
            <Input type="text" autoComplete="name" placeholder="Your full name" {...register('name')} />
          </FormField>

          <FormField
            label="Mobile number"
            error={errors.phone?.message}
            helperText="10-digit Indian mobile number"
            required
          >
            <Input type="tel" inputMode="numeric" autoComplete="tel" placeholder="9876543210" {...register('phone')} />
          </FormField>

          <FormField label="Email address (optional)" error={errors.email?.message}>
            <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
          </FormField>

          <FormField label="Password" htmlFor={passwordId} error={errors.password?.message} required>
            <div className="relative">
              <Input
                id={passwordId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a strong password"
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

          <ul aria-label="Password requirements" className="grid grid-cols-1 gap-1 text-xs text-[#5f6b63] sm:grid-cols-3">
            {[
              { ok: rules.minLength, label: '8+ characters' },
              { ok: rules.hasUpper, label: '1 uppercase' },
              { ok: rules.hasDigit, label: '1 number' },
            ].map((item) => (
              <li
                key={item.label}
                className={item.ok ? 'inline-flex items-center gap-1 font-semibold text-[#166534]' : 'inline-flex items-center gap-1'}
              >
                <Check className={item.ok ? 'h-3.5 w-3.5 opacity-100' : 'h-3.5 w-3.5 opacity-30'} aria-hidden="true" />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>

          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5f6b63]">
          Already have an account with {brandConfig.name}?{' '}
          <Link to={loginLink} className="font-semibold text-[#2e5a38] underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </section>
  );
}
