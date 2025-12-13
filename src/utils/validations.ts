/**
 * Common validation utilities
 * Centralized validation functions for form inputs
 */

interface ValidationResult {
  isValid: boolean
  error: string | null
}

/**
 * Validate username/email
 * - Must not be empty
 * - If email format: must be valid email
 * - If username: must be 3-20 chars, alphanumeric + underscore
 */
export function validateUsername(username: string): ValidationResult {
  if (!username || username.trim() === '') {
    return { isValid: false, error: 'Username is required' }
  }

  const trimmed = username.trim()

  // Check if it looks like an email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (emailRegex.test(trimmed)) {
    return { isValid: true, error: null }
  }

  // Otherwise validate as username
  if (trimmed.length < 3) {
    return { isValid: false, error: 'Username must be at least 3 characters' }
  }

  if (trimmed.length > 20) {
    return { isValid: false, error: 'Username must not exceed 20 characters' }
  }

  const usernameRegex = /^[a-zA-Z0-9_]+$/
  if (!usernameRegex.test(trimmed)) {
    return {
      isValid: false,
      error: 'Username can only contain letters, numbers, and underscores'
    }
  }

  return { isValid: true, error: null }
}

/**
 * Validate password
 * - Must not be empty
 * - Minimum 6 characters
 * - Should contain at least one letter and one number (recommended)
 */
export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { isValid: false, error: 'Password is required' }
  }

  if (password.length < 6) {
    return { isValid: false, error: 'Password must be at least 6 characters' }
  }

  // Optional: stricter validation
  const hasLetter = /[a-zA-Z]/.test(password)
  const hasNumber = /\d/.test(password)

  if (!hasLetter || !hasNumber) {
    return {
      isValid: false,
      error: 'Password should contain both letters and numbers'
    }
  }

  return { isValid: true, error: null }
}

/**
 * Validate all login form fields
 */
export function validateLoginForm(
  username: string,
  password: string
): { isValid: boolean; errors: { username?: string; password?: string } } {
  const errors: { username?: string; password?: string } = {}

  const usernameValidation = validateUsername(username)
  if (!usernameValidation.isValid) {
    errors.username = usernameValidation.error || 'Invalid username'
  }

  const passwordValidation = validatePassword(password)
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error || 'Invalid password'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}
