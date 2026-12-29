import { consentLabel, decisionDate, mergeConsents, unsentWithdrawals } from '../consents';

const yes = { granted: true, at: '2026-11-02T10:00:00Z' };
const no = { granted: false, at: '2026-12-14T10:00:00Z' };

test('un retrait plus récent l’emporte sur l’accord gardé par le serveur', () => {
  expect(mergeConsents({ coach: no }, { coach: yes })).toEqual({ coach: no });
  expect(mergeConsents({ coach: yes }, { coach: no })).toEqual({ coach: no });
});

test('une autorisation connue d’un seul côté est gardée', () => {
  expect(mergeConsents({ sms: yes }, { coach: no })).toEqual({ coach: no, sms: yes });
  expect(mergeConsents({}, {})).toEqual({});
});

test('le libellé distingue un retrait d’un refus', () => {
  expect(consentLabel()).toBe('Pas encore autorisé');
  expect(consentLabel(yes)).toBe('Accepté le 2 novembre 2026');
  expect(consentLabel(no)).toBe('Retiré le 14 décembre 2026');
  expect(consentLabel({ ...no, refused: true })).toBe('Refusé le 14 décembre 2026');
});

test('seul un retrait plus récent que l’accord du serveur lui est renvoyé', () => {
  expect(unsentWithdrawals({ coach: no }, { coach: yes })).toEqual(['coach']);
  expect(unsentWithdrawals({ coach: yes }, { coach: no })).toEqual([]);
  expect(unsentWithdrawals({ coach: no }, {})).toEqual([]);
});

test('un retrait l’emporte même si l’horloge du téléphone retarde', () => {
  const late = Date.parse('2026-07-01T00:00:00Z');
  const withdrawn = { granted: false, at: decisionDate(yes, late) };
  expect(mergeConsents({ coach: withdrawn }, { coach: yes })).toEqual({ coach: withdrawn });
  expect(decisionDate(undefined, late)).toBe('2026-07-01T00:00:00.000Z');
});
