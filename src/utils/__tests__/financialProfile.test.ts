import { EMPTY_PROFILE, PROFILE_QUESTIONS } from '../../constants/financialProfile';
import { answerCount, answerLabel, isFreeStatus, readProfile } from '../financialProfile';

const [status, income] = PROFILE_QUESTIONS;

test('réponses lues depuis le texte gardé par le serveur', () => {
  const raw = JSON.stringify({ status: 'salarie', income: '50_150', goal: '', accounts: ['mtn'] });
  expect(readProfile(raw)).toEqual({ status: 'salarie', income: '50_150', goal: null, household: null });
  expect(answerCount(readProfile(raw))).toBe(2);
});

test('contenu absent ou illisible : aucune réponse, sans erreur', () => {
  for (const raw of [null, undefined, '', 'pas du JSON', '[]', '12', 'null']) {
    expect(readProfile(raw)).toEqual(EMPTY_PROFILE);
  }
});

test('situation libre : le texte saisi est la réponse', () => {
  expect(answerLabel(status, 'Couturière à domicile')).toBe('Couturière à domicile');
  expect(isFreeStatus(status, 'Couturière à domicile')).toBe(true);
  expect(isFreeStatus(status, 'salarie')).toBe(false);
  expect(answerLabel(status, 'salarie')).toBe('Salarié');
  expect(answerLabel(income, 'ancien_choix')).toBeNull();
  expect(answerLabel(income, null)).toBeNull();
});
