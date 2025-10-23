// Input validation and sanitization utilities

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  sanitized?: any
}

// Email validation
export function validateEmail(email: string): ValidationResult {
  const errors: string[] = []

  if (!email || typeof email !== "string") {
    errors.push("Email is required")
    return { isValid: false, errors }
  }

  const trimmed = email.trim().toLowerCase()

  // Basic email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(trimmed)) {
    errors.push("Invalid email format")
  }

  // Check length
  if (trimmed.length > 254) {
    errors.push("Email is too long")
  }

  // Check for suspicious patterns
  if (trimmed.includes("..") || trimmed.startsWith(".") || trimmed.endsWith(".")) {
    errors.push("Invalid email format")
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: trimmed,
  }
}

// Password validation
export function validatePassword(password: string): ValidationResult {
  const errors: string[] = []

  if (!password || typeof password !== "string") {
    errors.push("Password is required")
    return { isValid: false, errors }
  }

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters")
  }

  if (password.length > 128) {
    errors.push("Password is too long")
  }

  // Check for at least one number or special character
  if (!/[0-9!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push("Password must contain at least one number or special character")
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: password, // Don't modify passwords
  }
}

// Name validation (first name, last name)
export function validateName(name: string, fieldName = "Name"): ValidationResult {
  const errors: string[] = []

  if (!name || typeof name !== "string") {
    errors.push(`${fieldName} is required`)
    return { isValid: false, errors }
  }

  const trimmed = name.trim()

  if (trimmed.length < 1) {
    errors.push(`${fieldName} is required`)
  }

  if (trimmed.length > 50) {
    errors.push(`${fieldName} is too long (max 50 characters)`)
  }

  // Allow letters, spaces, hyphens, apostrophes
  if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
    errors.push(`${fieldName} contains invalid characters`)
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: trimmed,
  }
}

// Phone validation (optional field)
export function validatePhone(phone: string | null | undefined): ValidationResult {
  const errors: string[] = []

  // Phone is optional
  if (!phone || phone.trim() === "") {
    return { isValid: true, errors: [], sanitized: null }
  }

  if (typeof phone !== "string") {
    errors.push("Invalid phone number format")
    return { isValid: false, errors }
  }

  const trimmed = phone.trim()

  // Remove common formatting characters
  const digitsOnly = trimmed.replace(/[\s\-$$$$+.]/g, "")

  // Check if it's all digits (after removing formatting)
  if (!/^\d+$/.test(digitsOnly)) {
    errors.push("Phone number must contain only digits and formatting characters")
  }

  // Check length (10-15 digits is reasonable for international numbers)
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.push("Phone number must be between 10 and 15 digits")
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: trimmed,
  }
}

// Text input validation (for messages, subjects, etc.)
export function validateText(text: string, fieldName: string, minLength = 1, maxLength = 1000): ValidationResult {
  const errors: string[] = []

  if (!text || typeof text !== "string") {
    errors.push(`${fieldName} is required`)
    return { isValid: false, errors }
  }

  const trimmed = text.trim()

  if (trimmed.length < minLength) {
    errors.push(`${fieldName} must be at least ${minLength} characters`)
  }

  if (trimmed.length > maxLength) {
    errors.push(`${fieldName} must be less than ${maxLength} characters`)
  }

  // Check for suspicious patterns (basic XSS prevention)
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // onclick=, onerror=, etc.
    /<iframe/i,
    /<object/i,
    /<embed/i,
  ]

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(trimmed)) {
      errors.push(`${fieldName} contains invalid content`)
      break
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: trimmed,
  }
}

// Sanitize HTML (strip all HTML tags)
export function sanitizeHtml(input: string): string {
  if (!input || typeof input !== "string") return ""
  return input.replace(/<[^>]*>/g, "").trim()
}

// Validate and sanitize signup data
export function validateSignupData(data: {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}): ValidationResult {
  const errors: string[] = []
  const sanitized: any = {}

  // Validate email
  const emailResult = validateEmail(data.email)
  if (!emailResult.isValid) {
    errors.push(...emailResult.errors)
  } else {
    sanitized.email = emailResult.sanitized
  }

  // Validate password
  const passwordResult = validatePassword(data.password)
  if (!passwordResult.isValid) {
    errors.push(...passwordResult.errors)
  } else {
    sanitized.password = passwordResult.sanitized
  }

  // Validate first name
  const firstNameResult = validateName(data.firstName, "First name")
  if (!firstNameResult.isValid) {
    errors.push(...firstNameResult.errors)
  } else {
    sanitized.firstName = firstNameResult.sanitized
  }

  // Validate last name
  const lastNameResult = validateName(data.lastName, "Last name")
  if (!lastNameResult.isValid) {
    errors.push(...lastNameResult.errors)
  } else {
    sanitized.lastName = lastNameResult.sanitized
  }

  // Validate phone (optional)
  const phoneResult = validatePhone(data.phone)
  if (!phoneResult.isValid) {
    errors.push(...phoneResult.errors)
  } else {
    sanitized.phone = phoneResult.sanitized
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized,
  }
}

// Validate contact form data
export function validateContactData(data: {
  name: string
  email: string
  subject: string
  category: string
  message: string
}): ValidationResult {
  const errors: string[] = []
  const sanitized: any = {}

  // Validate name
  const nameResult = validateName(data.name, "Name")
  if (!nameResult.isValid) {
    errors.push(...nameResult.errors)
  } else {
    sanitized.name = nameResult.sanitized
  }

  // Validate email
  const emailResult = validateEmail(data.email)
  if (!emailResult.isValid) {
    errors.push(...emailResult.errors)
  } else {
    sanitized.email = emailResult.sanitized
  }

  // Validate subject
  const subjectResult = validateText(data.subject, "Subject", 3, 200)
  if (!subjectResult.isValid) {
    errors.push(...subjectResult.errors)
  } else {
    sanitized.subject = subjectResult.sanitized
  }

  // Validate category
  const validCategories = ["general", "support", "feedback", "bug", "feature"]
  if (!validCategories.includes(data.category)) {
    errors.push("Invalid category")
  } else {
    sanitized.category = data.category
  }

  // Validate message
  const messageResult = validateText(data.message, "Message", 10, 5000)
  if (!messageResult.isValid) {
    errors.push(...messageResult.errors)
  } else {
    sanitized.message = messageResult.sanitized
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized,
  }
}
