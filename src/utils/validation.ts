export const MIN_PASSWORD = 8;

type Errors<K extends string> = Partial<Record<K, string>>;
type LoginValues = { email: string; password: string };
type SignupValues = LoginValues & { fullName: string; confirmation: string; acceptTerms: boolean };

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export const validateLogin = ({ email, password }: LoginValues) => {
  const errors: Errors<'email' | 'password'> = {};
  if (!email.trim())        errors.email = "L'adresse e-mail est requise";
  else if (!isEmail(email)) errors.email = "L'adresse e-mail n'est pas valide";
  if (!password)            errors.password = 'Le mot de passe est requis';
  return errors;
};

export const validateNewPassword = (password: string, confirmation: string) => {
  const errors: Errors<'password' | 'confirmation'> = {};
  if (password.length < MIN_PASSWORD) errors.password = `Au moins ${MIN_PASSWORD} caractères`;
  if (confirmation !== password)      errors.confirmation = 'Les mots de passe ne correspondent pas';
  return errors;
};

export const validateSignup = (
  { fullName, email, password, confirmation, acceptTerms }: SignupValues,
  { termsRequired }: { termsRequired: boolean },
) => {
  const errors: Errors<keyof SignupValues> = { ...validateLogin({ email, password }), ...validateNewPassword(password, confirmation) };
  if (!password)        errors.password = 'Le mot de passe est requis';
  if (!fullName.trim()) errors.fullName = 'Le nom complet est requis';
  if (termsRequired && !acceptTerms) errors.acceptTerms = 'Vous devez accepter ces documents pour continuer';
  return errors;
};
