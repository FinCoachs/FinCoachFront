import { mergeConsents } from '../consents';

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
