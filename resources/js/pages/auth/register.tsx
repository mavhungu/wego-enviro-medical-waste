import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Eye, EyeOff, Mail, Lock, User, Check, X } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
};

interface PasswordStrength {
  score: number;
  feedback: string[];
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    score: 0,
    feedback: [],
    hasMinLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecial: false,
  });

  const { data, setData, post, processing, errors, reset } = useForm<Required<RegisterForm>>({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  // Password strength checker
  useEffect(() => {
    const checkPasswordStrength = (password: string): PasswordStrength => {
      const hasMinLength = password.length >= 8;
      const hasUppercase = /[A-Z]/.test(password);
      const hasLowercase = /[a-z]/.test(password);
      const hasNumber = /\d/.test(password);
      const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      
      const checks = [hasMinLength, hasUppercase, hasLowercase, hasNumber, hasSpecial];
      const score = checks.filter(Boolean).length;
      
      const feedback = [];
      if (!hasMinLength) feedback.push('At least 8 characters');
      if (!hasUppercase) feedback.push('One uppercase letter');
      if (!hasLowercase) feedback.push('One lowercase letter');
      if (!hasNumber) feedback.push('One number');
      if (!hasSpecial) feedback.push('One special character');
      
      return {
        score,
        feedback,
        hasMinLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial,
      };
    };

    if (data.password) {
      setPasswordStrength(checkPasswordStrength(data.password));
    } else {
      setPasswordStrength({
        score: 0,
        feedback: [],
        hasMinLength: false,
        hasUppercase: false,
        hasLowercase: false,
        hasNumber: false,
        hasSpecial: false,
      });
    }
  }, [data.password]);

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    post(route('register'), {
      onFinish: () => {
        reset('password', 'password_confirmation');
        setIsSubmitting(false);
      },
      onError: () => {
        setIsSubmitting(false);
      }
    });
  };

  const isFormValid = 
    data.name.trim() !== '' && 
    data.email.trim() !== '' && 
    data.password.trim() !== '' && 
    data.password_confirmation.trim() !== '' &&
    data.password === data.password_confirmation &&
    passwordStrength.score >= 4;

  const getPasswordStrengthColor = (score: number) => {
    if (score < 2) return 'bg-red-500';
    if (score < 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = (score: number) => {
    if (score < 2) return 'Weak';
    if (score < 4) return 'Medium';
    return 'Strong';
  };

  const passwordsMatch = data.password_confirmation && data.password === data.password_confirmation;
  const passwordsDontMatch = data.password_confirmation && data.password !== data.password_confirmation;

  return (
    <AuthLayout title="Create an account" description="Enter your details below to create your account">
      <Head title="Register" />
      
      <form className="space-y-6" onSubmit={submit} noValidate>
        <div className="space-y-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-gray-700">
              Full name
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="name"
                type="text"
                className={`pl-10 transition-all duration-200 ${
                  errors.name 
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                } hover:border-gray-400`}
                required
                autoFocus
                tabIndex={1}
                autoComplete="name"
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                disabled={processing}
                placeholder="Enter your full name"
                aria-describedby={errors.name ? "name-error" : undefined}
                aria-invalid={!!errors.name}
              />
            </div>
            {errors.name && (
              <InputError message={errors.name} id="name-error" />
            )}
          </div>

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
                tabIndex={2}
                autoComplete="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                disabled={processing}
                placeholder="Enter your email address"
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
            <Label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </Label>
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
                tabIndex={3}
                autoComplete="new-password"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                disabled={processing}
                placeholder="Create a strong password"
                aria-describedby={errors.password ? "password-error" : "password-strength"}
                aria-invalid={!!errors.password}
              />
              <button
                type="button"
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            
            {/* Password Strength Indicator */}
            {data.password && (
              <div className="space-y-2" id="password-strength">
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor(passwordStrength.score)}`}
                      style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                    />
                  </div>
                  <span className={`text-xs font-medium ${
                    passwordStrength.score < 2 ? 'text-red-600' : 
                    passwordStrength.score < 4 ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {getPasswordStrengthText(passwordStrength.score)}
                  </span>
                </div>
                
                {passwordStrength.feedback.length > 0 && (
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    {[
                      { key: 'length', text: 'At least 8 characters', met: passwordStrength.hasMinLength },
                      { key: 'uppercase', text: 'One uppercase letter', met: passwordStrength.hasUppercase },
                      { key: 'lowercase', text: 'One lowercase letter', met: passwordStrength.hasLowercase },
                      { key: 'number', text: 'One number', met: passwordStrength.hasNumber },
                      { key: 'special', text: 'One special character', met: passwordStrength.hasSpecial },
                    ].map(({ key, text, met }) => (
                      <div key={key} className={`flex items-center space-x-2 ${met ? 'text-green-600' : 'text-gray-500'}`}>
                        {met ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {errors.password && (
              <InputError message={errors.password} id="password-error" />
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <Label htmlFor="password_confirmation" className="text-sm font-medium text-gray-700">
              Confirm password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="password_confirmation"
                type={showConfirmPassword ? "text" : "password"}
                className={`pl-10 pr-10 transition-all duration-200 ${
                  errors.password_confirmation || passwordsDontMatch
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                    : passwordsMatch
                    ? 'border-green-300 focus:border-green-500 focus:ring-green-500'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                } hover:border-gray-400`}
                required
                tabIndex={4}
                autoComplete="new-password"
                value={data.password_confirmation}
                onChange={(e) => setData('password_confirmation', e.target.value)}
                disabled={processing}
                placeholder="Confirm your password"
                aria-describedby={errors.password_confirmation ? "password-confirmation-error" : undefined}
                aria-invalid={!!errors.password_confirmation || passwordsDontMatch}
              />
              <div className="absolute right-3 top-3 flex items-center space-x-1">
                {passwordsMatch && (
                  <Check className="h-4 w-4 text-green-500" />
                )}
                {passwordsDontMatch && (
                  <X className="h-4 w-4 text-red-500" />
                )}
                <button
                  type="button"
                  className="text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                  aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            
            {passwordsDontMatch && (
              <div className="text-sm text-red-600">Passwords do not match</div>
            )}
            
            {errors.password_confirmation && (
              <InputError message={errors.password_confirmation} id="password-confirmation-error" />
            )}
          </div>
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className={`w-full h-11 font-medium transition-all duration-200 ${
            isFormValid && !processing
              ? 'bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-200' 
              : 'bg-gray-300 cursor-not-allowed'
          }`}
          tabIndex={5} 
          disabled={processing || !isFormValid}
        >
          {(processing || isSubmitting) ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </Button>

        {/* Login link */}
        <div className="text-center">
          <span className="text-sm text-gray-600">Already have an account? </span>
          <TextLink 
            href={route('login')} 
            className="text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors"
            tabIndex={6}
          >
            Sign in
          </TextLink>
        </div>
      </form>
    </AuthLayout>
  );
}