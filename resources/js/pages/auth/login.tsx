import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

type LoginForm = {
  email: string;
  password: string;
  remember: boolean;
};

interface LoginProps {
  status?: string;
  canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { data, setData, post, processing, errors, reset } = useForm<Required<LoginForm>>({
    email: '',
    password: '',
    remember: false,
  });

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    post(route('login'), {
      onFinish: () => {
        reset('password');
        setIsSubmitting(false);
      },
      onError: () => {
        setIsSubmitting(false);
      }
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const isFormValid = data.email.trim() !== '' && data.password.trim() !== '';

  return (
    <AuthLayout title="Welcome back" description="Sign in to your account to continue">
      <Head title="Log in" />

      {status && (
        <div className="mb-6 rounded-lg bg-green-50 border border-green-200 p-4 text-center">
          <div className="text-sm font-medium text-green-800">{status}</div>
        </div>
      )}

      <form className="space-y-6" onSubmit={submit} noValidate>
        <div className="space-y-4">
          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                className={`pl-10 transition-all duration-200 ${
                  errors.email 
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                } hover:border-gray-400`}
                required
                autoFocus
                tabIndex={1}
                autoComplete="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                placeholder="Enter your email"
                aria-describedby={errors.email ? "email-error" : undefined}
                aria-invalid={!!errors.email}
              />
            </div>
            {errors.email && (
              <InputError message={errors.email} id="email-error" />
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </Label>
              {canResetPassword && (
                <TextLink 
                  href={route('password.request')} 
                  className="text-sm text-blue-600 hover:text-blue-500 transition-colors" 
                  tabIndex={5}
                >
                  Forgot password?
                </TextLink>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                className={`pl-10 pr-10 transition-all duration-200 ${
                  errors.password 
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                } hover:border-gray-400`}
                required
                tabIndex={2}
                autoComplete="current-password"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                placeholder="Enter your password"
                aria-describedby={errors.password ? "password-error" : undefined}
                aria-invalid={!!errors.password}
              />
              <button
                type="button"
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors"
                onClick={togglePasswordVisibility}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <InputError message={errors.password} id="password-error" />
            )}
          </div>

          {/* Remember Me */}
          <div className="flex items-center space-x-3">
            <Checkbox 
              id="remember" 
              name="remember" 
              className="border-gray-300 text-blue-600 focus:ring-blue-500" 
              checked={data.remember} 
              onCheckedChange={(checked) => setData('remember', !!checked)}
              tabIndex={3} 
            />
            <Label htmlFor="remember" className="text-sm text-gray-700 cursor-pointer">
              Remember me for 30 days
            </Label>
          </div>
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className={`w-full h-11 font-medium transition-all duration-200 hover:cursor-pointer ${
            isFormValid && !processing
              ? 'bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-200' 
              : 'bg-gray-300 cursor-not-allowed'
          }`}
          tabIndex={4} 
          disabled={processing || !isFormValid}
        >
          {(processing || isSubmitting) ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </Button>

        {/* Sign up link */}
        <div className="text-center">
          <span className="text-sm text-gray-600">Don't have an account? </span>
          <TextLink 
            href={route('register')} 
            className="text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors"
            tabIndex={6}
          >
            Create account
          </TextLink>
        </div>
      </form>
    </AuthLayout>
  );
}