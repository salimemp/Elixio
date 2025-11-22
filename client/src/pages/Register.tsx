import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getLoginUrl } from '@/const';

export default function Register() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.fullName) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!acceptedTerms) {
      newErrors.terms = 'You must accept the Terms of Use';
    }

    if (!acceptedPrivacy) {
      newErrors.privacy = 'You must accept the Privacy Policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors below');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate registration API call
      // In a real app, this would call a backend endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Store acceptance in localStorage
      localStorage.setItem('termsAccepted', JSON.stringify({
        acceptedAt: new Date().toISOString(),
        version: '1.0.0',
        email: formData.email,
      }));

      localStorage.setItem('privacyAccepted', JSON.stringify({
        acceptedAt: new Date().toISOString(),
        version: '1.0.0',
        email: formData.email,
      }));

      toast.success('Registration successful! Redirecting to login...');

      // Redirect to login after 2 seconds
      setTimeout(() => {
        window.location.href = getLoginUrl();
      }, 2000);
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <UserPlus className="w-10 h-10 text-purple-300" />
            <h1 className="text-3xl font-bold text-white">Create Account</h1>
          </div>
          <p className="text-purple-200">
            Join Elixio and start your digital marketplace journey
          </p>
        </div>

        {/* Registration Form */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Registration</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-purple-200">
                  Full Name
                </Label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                />
                {errors.fullName && (
                  <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.fullName}
                  </div>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-purple-200">
                  Email Address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                />
                {errors.email && (
                  <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.email}
                  </div>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-purple-200">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                />
                {errors.password && (
                  <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.password}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-purple-200">
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                />
                {errors.confirmPassword && (
                  <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.confirmPassword}
                  </div>
                )}
              </div>

              {/* Terms of Use Checkbox */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={acceptedTerms}
                    onCheckedChange={(checked) => {
                      setAcceptedTerms(checked as boolean);
                      if (checked && errors.terms) {
                        setErrors(prev => ({
                          ...prev,
                          terms: '',
                        }));
                      }
                    }}
                    className="mt-1"
                  />
                  <Label htmlFor="terms" className="text-purple-200 cursor-pointer flex-1">
                    <span>
                      I accept the{' '}
                      <a
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-300 hover:text-purple-100 underline font-semibold"
                      >
                        Terms of Use
                      </a>
                    </span>
                    <p className="text-xs text-purple-300 mt-1">
                      Please review our terms and conditions before proceeding
                    </p>
                  </Label>
                </div>
                {errors.terms && (
                  <div className="flex items-center gap-2 text-red-400 text-sm ml-6">
                    <AlertCircle className="w-4 h-4" />
                    {errors.terms}
                  </div>
                )}
              </div>

              {/* Privacy Policy Checkbox */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="privacy"
                    checked={acceptedPrivacy}
                    onCheckedChange={(checked) => {
                      setAcceptedPrivacy(checked as boolean);
                      if (checked && errors.privacy) {
                        setErrors(prev => ({
                          ...prev,
                          privacy: '',
                        }));
                      }
                    }}
                    className="mt-1"
                  />
                  <Label htmlFor="privacy" className="text-purple-200 cursor-pointer flex-1">
                    <span>
                      I accept the{' '}
                      <a
                        href="/privacy-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-300 hover:text-purple-100 underline font-semibold"
                      >
                        Privacy Policy
                      </a>
                    </span>
                    <p className="text-xs text-purple-300 mt-1">
                      We are committed to protecting your personal data
                    </p>
                  </Label>
                </div>
                {errors.privacy && (
                  <div className="flex items-center gap-2 text-red-400 text-sm ml-6">
                    <AlertCircle className="w-4 h-4" />
                    {errors.privacy}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white mt-6"
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>

              {/* Login Link */}
              <div className="text-center pt-4 border-t border-white/10">
                <p className="text-purple-200 text-sm">
                  Already have an account?{' '}
                  <a
                    href={getLoginUrl()}
                    className="text-purple-300 hover:text-purple-100 font-semibold"
                  >
                    Sign in here
                  </a>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="bg-white/5 border-white/10 mt-6">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-purple-200">
                <p className="font-semibold mb-1">Secure Registration</p>
                <p>Your data is encrypted and protected with industry-standard security measures.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
