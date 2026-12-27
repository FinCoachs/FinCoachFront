// Complète app.json avec ce qui dépend de l'environnement de build.
module.exports = ({ config }) => {
  const android = { ...config.android };

  // Fourni par EAS (variable de type « file »), jamais versionné : active FCM.
  if (process.env.GOOGLE_SERVICES_JSON) {
    android.googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  }

  // Permission utile au menu de développement uniquement.
  if (['preview', 'production'].includes(process.env.EAS_BUILD_PROFILE)) {
    android.blockedPermissions = ['android.permission.SYSTEM_ALERT_WINDOW'];
  }

  return { ...config, android };
};
