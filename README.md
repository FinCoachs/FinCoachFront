# FinCoach — application mobile

Suivi de comptes bancaires et Mobile Money, budgets, import des transactions depuis les SMS (Android) et coach financier IA. Application Expo SDK 57 / React Native, en TypeScript strict. Le backend Laravel est dans un dépôt séparé (FinCoachBack).

## Démarrer

```bash
nvm use            # version de Node définie dans .nvmrc
npm install
npm run web        # dans le navigateur
npm run android    # build de développement sur un appareil ou un émulateur
```

L'import SMS, la connexion Google et les notifications push utilisent du code natif : ils ne fonctionnent pas dans Expo Go. Après un changement de `app.json` ou d'une dépendance native, régénérer le projet Android avec `npx expo prebuild --clean`.

## Configuration

Les valeurs par défaut sont dans `src/config.ts`. Pour les changer en local, copier `.env.example` vers `.env.local`. Pour un build EAS, définir ces variables dans l'environnement EAS correspondant (`development`, `preview`, `production`).

| Variable | Rôle |
|---|---|
| `EXPO_PUBLIC_API_URL` | Adresse de l'API |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Client OAuth Google de type « Web » |
| `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_PRIVACY_URL` | Pages légales ; les liens et la case d'acceptation n'apparaissent que si elles sont définies |
| `EXPO_PUBLIC_LEGAL_NOTICE_URL` | Mentions légales, dans Profil › Confidentialité et données ; la ligne n'apparaît que si l'adresse est définie |
| `EXPO_PUBLIC_SENTRY_DSN` | Clé d'envoi des rapports de plantage. Vide : rien n'est envoyé |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Source maps envoyées à Sentry pendant un build EAS. Le jeton est un secret : à définir dans EAS uniquement |
| `GOOGLE_SERVICES_JSON` | Fichier Firebase, en variable EAS de type « file ». Nécessaire aux notifications Android |

Les variables `EXPO_PUBLIC_*` sont lisibles dans l'application : ne jamais y mettre de secret.

La connexion Google sur Android demande en plus un client OAuth de type « Android » dans Google Cloud, avec le nom de paquet `com.eunock.FinCoach` et l'empreinte SHA-1 de chaque clé de signature.

### Rapports de plantage

Créer un projet « React Native » sur [sentry.io](https://sentry.io), puis renseigner les variables ci-dessus dans EAS. Un rapport contient l'erreur, le modèle d'appareil et la version de l'application ; jamais l'utilisateur, ses requêtes ni ses montants (`src/services/crashReporter.ts`). Dans les réglages du projet Sentry, activer aussi « Prevent Storing of IP Addresses », et mentionner Sentry dans la politique de confidentialité.

Une erreur rattrapée passe par `logError`. Une panne attendue (réseau, refus de l'utilisateur) étend `ExpectedError` : elle n'est pas signalée.

## Vérifier

```bash
npm run format     # Prettier
npm run lint
npm run typecheck
npm test
npm run e2e        # utilise le Google Chrome installé sur la machine
npx expo-doctor
```

Les tests de bout en bout (`e2e/`) pilotent la version web contre un faux backend : ils ne touchent jamais au vrai serveur. L'import SMS, la connexion Google et les notifications n'existent que sur Android : ils restent à vérifier sur un téléphone.

À chaque commit, un hook vérifie et formate les fichiers modifiés.

La CI GitHub contrôle le format, puis lance le lint, le typage, tous ces tests et un export Android à chaque pull request.

## Construire

```bash
eas build --profile preview --platform android      # APK de test
eas build --profile production --platform android   # AAB pour le Play Store
```

### Mises à jour à distance

Une correction qui ne touche que le code TypeScript ou les images peut être envoyée sans passer par le Play Store. L'application la télécharge au lancement et l'applique au lancement suivant.

```bash
eas update --channel preview --environment preview --message "…"         # d'abord sur les APK de test
eas update --channel production --environment production --message "…"   # puis pour tout le monde
npx sentry-expo-upload-sourcemaps dist                                   # si Sentry est configuré
```

**Tout changement natif demande un nouveau build et une nouvelle `version` dans `app.json`** : dépendance native ajoutée ou mise à jour, `modules/`, SDK Expo, permission, icône. Une mise à jour n'atteint que les builds de la même `version` ; sans ce changement, elle arriverait sur une application incapable de l'exécuter.

La règle automatique `fingerprint` ne convient pas ici : `app.config.js` dépend de variables propres aux builds EAS, donc l'empreinte calculée en local ne correspondrait jamais.

## Organisation

| Dossier | Contenu |
|---|---|
| `src/screens` | Un fichier par écran : assemblage, sans appel réseau direct |
| `src/components` | Composants partagés à la racine, composants d'une fonctionnalité dans son sous-dossier |
| `src/hooks` | Logique réutilisable : `useSmsImport`, `useChat`, `useRemoteList`… |
| `src/context` | Session, thème et données de l'utilisateur connecté |
| `src/services` | API (`resources.ts`), flux du coach, SMS, notifications, stockage |
| `src/utils` | Fonctions pures, testées dans `__tests__` |
| `src/constants` | Thème, opérateurs reconnus, types de transaction |

Quelques règles :

- Les montants sont des entiers : le franc CFA n'a pas de centimes.
- Un nouvel opérateur ou expéditeur SMS s'ajoute dans `src/constants/operators.ts`, avec un exemple de SMS anonymisé dans les tests du parseur.
- Le texte d'un SMS n'est jamais enregistré ni envoyé ; seule une empreinte est conservée pour éviter les doublons.
- Les commits suivent la forme `type(portée): description`, en français.
