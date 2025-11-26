import { useState, useEffect } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';

/**
 * Password Meter Component
 * Displays real-time password strength with visual feedback
 */

interface PasswordMeterProps {
  value: string;
  onChange: (value: string) => void;
  onStrengthChange?: (strength: PasswordStrength) => void;
  showRequirements?: boolean;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

interface PasswordStrength {
  score: number;
  level: 'very-weak' | 'weak' | 'fair' | 'good' | 'strong' | 'very-strong';
  feedback: string[];
  meetsPolicy: boolean;
}

const PASSWORD_REQUIREMENTS = {
  minLength: { label: 'At least 12 characters', regex: /.{12,}/ },
  uppercase: { label: 'At least one uppercase letter', regex: /[A-Z]/ },
  lowercase: { label: 'At least one lowercase letter', regex: /[a-z]/ },
  number: { label: 'At least one number', regex: /\d/ },
  special: { label: 'At least one special character', regex: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/ },
};

export function PasswordMeter({
  value,
  onChange,
  onStrengthChange,
  showRequirements = true,
  label = 'Password',
  placeholder = 'Enter a strong password',
  disabled = false,
}: PasswordMeterProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState<PasswordStrength>({
    score: 0,
    level: 'very-weak',
    feedback: [],
    meetsPolicy: false,
  });

  // Calculate password strength
  useEffect(() => {
    if (!value) {
      setStrength({
        score: 0,
        level: 'very-weak',
        feedback: [],
        meetsPolicy: false,
      });
      return;
    }

    let score = 0;
    const feedback: string[] = [];
    const requirements = { ...PASSWORD_REQUIREMENTS };

    // Check each requirement
    Object.entries(requirements).forEach(([key, req]) => {
      if (!req.regex.test(value)) {
        feedback.push(req.label);
      } else {
        score += 20;
      }
    });

    // Bonus for length
    if (value.length > 16) score += 10;
    if (value.length > 20) score += 5;

    // Check for common patterns
    if (/(.)\1{2,}/.test(value)) {
      feedback.push('Avoid repeating characters');
      score -= 10;
    }

    // Clamp score
    score = Math.min(100, Math.max(0, score));

    // Determine level
    let level: PasswordStrength['level'];
    if (score < 20) level = 'very-weak';
    else if (score < 40) level = 'weak';
    else if (score < 60) level = 'fair';
    else if (score < 80) level = 'good';
    else if (score < 95) level = 'strong';
    else level = 'very-strong';

    const newStrength: PasswordStrength = {
      score,
      level,
      feedback,
      meetsPolicy: feedback.length === 0,
    };

    setStrength(newStrength);
    onStrengthChange?.(newStrength);
  }, [value, onStrengthChange]);

  const getStrengthColor = () => {
    switch (strength.level) {
      case 'very-weak':
        return 'bg-red-500';
      case 'weak':
        return 'bg-orange-500';
      case 'fair':
        return 'bg-yellow-500';
      case 'good':
        return 'bg-lime-500';
      case 'strong':
        return 'bg-green-500';
      case 'very-strong':
        return 'bg-emerald-600';
      default:
        return 'bg-gray-300';
    }
  };

  const getStrengthLabel = () => {
    switch (strength.level) {
      case 'very-weak':
        return 'Very Weak';
      case 'weak':
        return 'Weak';
      case 'fair':
        return 'Fair';
      case 'good':
        return 'Good';
      case 'strong':
        return 'Strong';
      case 'very-strong':
        return 'Very Strong';
      default:
        return 'Unknown';
    }
  };

  const getStrengthTextColor = () => {
    switch (strength.level) {
      case 'very-weak':
        return 'text-red-600';
      case 'weak':
        return 'text-orange-600';
      case 'fair':
        return 'text-yellow-600';
      case 'good':
        return 'text-lime-600';
      case 'strong':
        return 'text-green-600';
      case 'very-strong':
        return 'text-emerald-700';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-900">
          {label}
        </label>
      )}

      {/* Password Input */}
      <div className="relative">
        <Input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
          disabled={disabled}
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5" />
          ) : (
            <Eye className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Strength Meter */}
      {value && (
        <div className="space-y-2">
          {/* Progress Bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                style={{ width: `${strength.score}%` }}
              />
            </div>
            <span className={`text-sm font-medium ${getStrengthTextColor()}`}>
              {getStrengthLabel()}
            </span>
          </div>

          {/* Feedback */}
          {strength.feedback.length > 0 && (
            <div className="space-y-1">
              {strength.feedback.map((item, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                  <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          )}

          {/* Success Message */}
          {strength.meetsPolicy && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>Password meets all requirements</span>
            </div>
          )}
        </div>
      )}

      {/* Requirements Checklist */}
      {showRequirements && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs font-medium text-gray-700 mb-2">Password Requirements:</p>
          <div className="space-y-1">
            {Object.entries(PASSWORD_REQUIREMENTS).map(([key, req]) => {
              const isMet = req.regex.test(value);
              return (
                <div
                  key={key}
                  className={`flex items-center gap-2 text-xs ${
                    isMet ? 'text-green-600' : 'text-gray-600'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                      isMet
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {isMet && <span className="text-white text-xs">✓</span>}
                  </div>
                  <span>{req.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default PasswordMeter;
