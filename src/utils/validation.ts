import { plural } from './format';

export const MIN_PASSWORD = 8;

type Errors<K extends string> = Partial<Record<K, string>>;
type LoginValues = { email: string; password: string };
export type SignupValues = LoginValues & { fullName: string; acceptTerms: boolean };

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export const emailError = (email: string) =>
  isEmail(email) ? undefined : 'Indiquez une adresse complète, comme nom@exemple.com.';

/** Nouveau mot de passe trop court : ce qu'il manque, pas seulement la règle. */
export const passwordError = (password: string) => {
  const missing = MIN_PASSWORD - password.length;
  if (missing <= 0) return undefined;
  return `Il manque ${plural(missing, 'caractère')}\u00a0: ${MIN_PASSWORD} au moins.`;
};

/** Ne garde que les champs en erreur. */
const present = <K extends string>(errors: Partial<Record<K, string | undefined>>) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as Errors<K>;

export const validateLogin = ({ email, password }: LoginValues) =>
  present<keyof LoginValues>({
    email: emailError(email),
    password: password ? undefined : 'Indiquez votre mot de passe.',
  });

export const validateNewPassword = (password: string, confirmation: string) =>
  present<'password' | 'confirmation'>({
    password: passwordError(password),
    confirmation: confirmation === password ? undefined : 'Les mots de passe ne correspondent pas.',
  });

export const validateSignup = (
  { fullName, email, password, acceptTerms }: SignupValues,
  { termsRequired }: { termsRequired: boolean },
) =>
  present<keyof SignupValues>({
    fullName: fullName.trim() ? undefined : 'Indiquez votre nom complet.',
    email: emailError(email),
    password: passwordError(password),
    acceptTerms: termsRequired && !acceptTerms ? 'Acceptez ces textes pour créer votre compte.' : undefined,
  });
