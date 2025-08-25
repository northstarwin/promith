export interface PasswordStrength {
  score: number; // 0-4 (0=very weak, 4=very strong)
  feedback: string;
  color: string;
  width: string;
}

export const calculatePasswordStrength = (password: string): PasswordStrength => {
  if (!password) {
    return {
      score: 0,
      feedback: 'Enter a password',
      color: 'bg-gray-300',
      width: '0%'
    };
  }

  let score = 0;
  const checks = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    longLength: password.length >= 12
  };

  // Base score calculation
  if (checks.length) score += 1;
  if (checks.lowercase) score += 0.5;
  if (checks.uppercase) score += 0.5;
  if (checks.number) score += 0.5;
  if (checks.special) score += 0.5;
  if (checks.longLength) score += 1;

  // Additional complexity bonuses
  if (password.length >= 16) score += 0.5;
  if (/(.)\1{2,}/.test(password)) score -= 0.5; // Penalize repeated characters
  if (/^(.{1,2})\1+$/.test(password)) score -= 1; // Penalize patterns

  // Normalize score to 0-4 range
  score = Math.max(0, Math.min(4, Math.round(score)));

  const strengthLevels = [
    {
      score: 0,
      feedback: 'Very Weak - Add more characters',
      color: 'bg-red-500',
      width: '20%'
    },
    {
      score: 1,
      feedback: 'Weak - Add uppercase, numbers, and symbols',
      color: 'bg-orange-500',
      width: '40%'
    },
    {
      score: 2,
      feedback: 'Fair - Almost there, add more complexity',
      color: 'bg-yellow-500',
      width: '60%'
    },
    {
      score: 3,
      feedback: 'Good - Strong password',
      color: 'bg-blue-500',
      width: '80%'
    },
    {
      score: 4,
      feedback: 'Excellent - Very strong password',
      color: 'bg-green-500',
      width: '100%'
    }
  ];

  return strengthLevels[score];
};

export const getPasswordRequirements = (password: string) => {
  return [
    {
      text: 'At least 8 characters',
      met: password.length >= 8
    },
    {
      text: 'Contains lowercase letter',
      met: /[a-z]/.test(password)
    },
    {
      text: 'Contains uppercase letter',
      met: /[A-Z]/.test(password)
    },
    {
      text: 'Contains number',
      met: /\d/.test(password)
    },
    {
      text: 'Contains special character',
      met: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    }
  ];
};
