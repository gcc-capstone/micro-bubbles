export function validate(email: string, password: string, name?: string) {
  if (name !== undefined && !name.trim()) return 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email.';
  if (!password) return 'Enter your password.';
  if (name !== undefined && password.length < 8) return 'Use at least 8 characters.';
  return '';
}
