import { toAlert } from '../alerts';

const alert = (message: string, plus = {}) =>
  toAlert({ id: 'n', message, lue: false, date: '2026-12-14', ...plus });

test('budget proche puis dépassé', () => {
  const near = alert('Budget « Alimentation » à 82%. Il reste 11 000 FCFA.', { categorie_id: 'al' });
  expect(near).toMatchObject({
    kind: 'near',
    title: 'Alimentation\u00a0: 82\u00a0% du plafond',
    text: 'Il reste 11\u202f000\u00a0FCFA.',
    categoryId: 'al',
  });
  expect(
    alert('Budget « Frais (école) » dépassé ! Vous avez dépensé 1 250 000 FCFA sur 900 000 FCFA.'),
  ).toMatchObject({
    kind: 'over',
    title: 'Frais (école)\u00a0: plafond dépassé',
    text: 'Vous avez dépensé 1\u202f250\u202f000\u00a0FCFA sur 900\u202f000\u00a0FCFA.',
    categoryId: null,
    categoryName: 'Frais (école)',
  });
});

test('rapport, conseil et message libre', () => {
  expect(
    alert('Votre rapport de novembre 2026 est prêt. Net : +12 000 FCFA.', { type: 'info' }),
  ).toMatchObject({
    kind: 'report',
    title: 'Votre rapport de novembre 2026 est prêt',
    text: 'Net : +12\u202f000\u00a0FCFA.',
  });
  expect(alert('Un nouveau conseil d’épargne', { type: 'conseil' })).toMatchObject({
    kind: 'advice',
    title: 'Un nouveau conseil d’épargne',
    text: '',
  });
  expect(alert('Bienvenue ! Ajoutez une opération.')).toMatchObject({
    kind: 'other',
    title: 'Bienvenue !',
    text: 'Ajoutez une opération.',
  });
});

test('une alerte lue sur ce téléphone le reste', () => {
  expect(toAlert({ id: 'n', message: 'A', lue: false, date: '2026-12-14' }, ['n']).read).toBe(true);
});
