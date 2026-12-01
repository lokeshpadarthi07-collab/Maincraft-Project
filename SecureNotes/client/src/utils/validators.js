export function evaluatePasswordStrength(password = "") {
  const checks = {
    minLength: password.length >= 6,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  let score = 0;
  if (checks.minLength) score += 1;
  if (password.length >= 10) score += 1;
  if (checks.hasUpper && checks.hasLower) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasSpecial) score += 1;

  if (!password) {
    return { score: 0, label: "", level: "empty", checks };
  }
  if (score <= 2) {
    return { score, label: "Weak", level: "weak", checks };
  }
  if (score === 3) {
    return { score, label: "Fair", level: "fair", checks };
  }
  if (score === 4) {
    return { score, label: "Strong", level: "strong", checks };
  }
  return { score, label: "Very Strong", level: "very-strong", checks };
}

export function isValidEmail(email = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
