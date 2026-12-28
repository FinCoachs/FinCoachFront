// Configuration Expo par défaut, plus l'identifiant qui relie un rapport Sentry à ses source maps.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

// Sans l'enregistrement d'écran, inutilisé : 1 Mo de moins dans l'application
module.exports = getSentryExpoConfig(__dirname, { includeWebReplay: false });
