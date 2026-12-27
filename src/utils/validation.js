export const MIN_PASSWORD = 8;

export const isEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim());

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!email.trim())        errors.email = "L'adresse e-mail est requise";
  else if (!isEmail(email)) errors.email = "L'adresse e-mail n'est pas valide";
  if (!password)            errors.password = 'Le mot de passe est requis';
  return errors;
};

export const validateNewPassword = (password, confirmation) => {
  const errors = {};
  if (password.length < MIN_PASSWORD) errors.password = `Au moins ${MIN_PASSWORD} caractères`;
  if (confirmation !== password)      errors.confirmation = 'Les mots de passe ne correspondent pas';
  return errors;
};

export const validateSignup = ({ fullName, email, password, confirmation, acceptTerms }, { termsRequired }) => {
  const errors = { ...validateLogin({ email, password }), ...validateNewPassword(password, confirmation) };
  if (!password)        errors.password = 'Le mot de passe est requis';
  if (!fullName.trim()) errors.fullName = 'Le nom complet est requis';
  if (termsRequired && !acceptTerms) errors.acceptTerms = 'Vous devez accepter ces documents pour continuer';
  return errors;
};
