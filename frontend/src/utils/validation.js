const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

export function validateName(name) {
  if (!name) return 'Name is required';
  if (name.length < 20) return 'Name must be at least 20 characters';
  if (name.length > 60) return 'Name must be at most 60 characters';
  return null;
}

export function validateAddress(address) {
  if (!address) return 'Address is required';
  if (address.length > 400) return 'Address must be at most 400 characters';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (password.length > 16) return 'Password must be at most 16 characters';
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password must contain at least one uppercase letter and one special character';
  }
  return null;
}

export function validateEmail(email) {
  if (!email) return 'Email is required';
  if (!EMAIL_REGEX.test(email)) return 'Invalid email format';
  return null;
}

export function validateForm(fields) {
  const errors = {};
  for (const [field, validator] of Object.entries(fields)) {
    const msg = validator();
    if (msg) errors[field] = msg;
  }
  return Object.keys(errors).length > 0 ? errors : null;
}
