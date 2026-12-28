/**
 * Échec normal : réseau, serveur ou refus de l'utilisateur. Il est affiché à
 * l'écran, mais n'est pas un défaut de l'application : on ne le signale pas.
 */
export class ExpectedError extends Error {}
