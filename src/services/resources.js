// Toutes les routes de l'API utilisées par l'application, regroupées par ressource.
import api from './api';

const data = (promise) => promise.then((res) => res.data);

export const authApi = {
  login:          (email, password) => data(api.post('/login', { email, password })),
  register:       (fields)          => data(api.post('/register', fields)),
  google:         (accessToken)     => data(api.post('/auth/google', { token: accessToken })).then((r) => r.data),
  logout:         ()                => api.post('/logout', null, { timeout: 8_000 }),
  me:             ()                => data(api.get('/user')).then((r) => r.data),
  updateInfo:     (fields)          => data(api.patch('/user', fields)).then((r) => r.data),
  updatePassword: (fields)          => data(api.patch('/user/password', fields)),
  // Le backend attend une chaîne, pas un objet
  updateProfile:  (profile)         => data(api.patch('/user/profil', { profil: JSON.stringify(profile) })),
  savePushToken:  (token)           => data(api.post('/user/push-token', { token })),
};

export const accountsApi = {
  list:   ()       => data(api.get('/comptes/')).then((r) => r.data),
  create: (fields) => data(api.post('/comptes/', fields)).then((r) => r.data),
  remove: (id)     => data(api.delete(`/comptes/${id}`)),
};

export const categoriesApi = {
  // Le backend répond 404 quand l'utilisateur n'a encore aucune catégorie
  list: () =>
    data(api.get('/budgets/categories', { validateStatus: (s) => s === 200 || s === 404 }))
      .then((r) => r.data ?? []),
  create: (fields)     => data(api.post('/budgets/', fields)).then((r) => r.data),
  update: (id, fields) => data(api.put(`/budgets/${id}`, fields)).then((r) => r.data),
  remove: (id)         => data(api.delete(`/budgets/${id}`)),
};

export const transactionsApi = {
  list:   (limit)  => data(api.get('/transactions/', { params: { limit } })).then((r) => r.data),
  create: (fields) => data(api.post('/transactions/', fields)).then((r) => r.data),
  remove: (id)     => data(api.delete(`/transactions/${id}`)),
};

export const alertsApi = {
  list:        () => data(api.get('/alertes')),
  markAllRead: () => data(api.post('/alertes/lire')),
};

export const recommendationsApi = {
  list: () => data(api.get('/recommandations')).then((r) => r.data),
};

export const chatApi = {
  conversations: ()   => data(api.get('/chat/conversations')).then((r) => r.data),
  messages:      (id) => data(api.get(`/chat/conversations/${id}/messages`)).then((r) => r.data),
  latestId:      ()   => data(api.get('/chat/conversation/latest')).then((r) => r.conversation_id),
  remove:        (id) => data(api.delete(`/chat/conversations/${id}`)),
};
