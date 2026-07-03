const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

const nameRules = {
  minLength: { value: 20, message: 'Name must be at least 20 characters' },
  maxLength: { value: 60, message: 'Name must be at most 60 characters' },
};

const addressRules = {
  maxLength: { value: 400, message: 'Address must be at most 400 characters' },
};

const passwordRules = {
  minLength: { value: 8, message: 'Password must be at least 8 characters' },
  maxLength: { value: 16, message: 'Password must be at most 16 characters' },
  pattern: {
    value: PASSWORD_REGEX,
    message: 'Password must contain at least one uppercase letter and one special character',
  },
};

function validateName(name) {
  if (!name || typeof name !== 'string') return 'Name is required';
  if (name.length < 20) return 'Name must be at least 20 characters';
  if (name.length > 60) return 'Name must be at most 60 characters';
  return null;
}

function validateAddress(address) {
  if (!address || typeof address !== 'string') return 'Address is required';
  if (address.length > 400) return 'Address must be at most 400 characters';
  return null;
}

function validatePassword(password) {
  if (!password || typeof password !== 'string') return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (password.length > 16) return 'Password must be at most 16 characters';
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password must contain at least one uppercase letter and one special character';
  }
  return null;
}

function validateEmail(email) {
  if (!email || typeof email !== 'string') return 'Email is required';
  if (!EMAIL_REGEX.test(email)) return 'Invalid email format';
  return null;
}

function collectErrors(validators) {
  const errors = {};
  for (const [field, fn] of Object.entries(validators)) {
    const msg = fn();
    if (msg) errors[field] = msg;
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

module.exports = {
  EMAIL_REGEX,
  PASSWORD_REGEX,
  nameRules,
  addressRules,
  passwordRules,
  validateName,
  validateAddress,
  validatePassword,
  validateEmail,
  collectErrors,
};
