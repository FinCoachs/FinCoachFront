// Complète app.json avec ce qui dépend de l'environnement de build.
module.exports = ({ config }) => {
  const android = { ...config.android };
  const plugins = [...config.plugins];

  // Fourni par EAS (variable de type « file »), jamais versionné : active FCM.
  if (process.env.GOOGLE_SERVICES_JSON) {
    android.googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  }

  // Permission utile au menu de développement uniquement.
  if (['preview', 'production'].includes(process.env.EAS_BUILD_PROFILE)) {
    android.blockedPermissions = ['android.permission.SYSTEM_ALERT_WINDOW'];
  }

  // Envoi des source maps à Sentry pendant le build. Le greffon ferait échouer un
  // build sans jeton : il n'est ajouté que si tout est configuré.
  const organization = process.env.SENTRY_ORG;
  const project = process.env.SENTRY_PROJECT;
  if (process.env.SENTRY_AUTH_TOKEN && organization && project) {
    plugins.push(['@sentry/react-native/expo', { organization, project }]);
  }

  return { ...config, android, plugins };
};
