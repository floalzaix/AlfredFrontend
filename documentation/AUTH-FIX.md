# Correctif authentification frontend

## Changements
- L'URL de développement pointe vers `http://localhost:5050` sans `/api`, conformément aux routes visibles dans Swagger (`/auth/login`, `/auth/register`, `/auth/me`).
- Le schéma utilisateur correspond aux champs publics `id`, `username`, `email`. Il ne demande plus `password`, `createdAt` ou `updatedAt`.
- Le parseur de token accepte `access_token` (snake_case) et `accessToken` (camelCase).
- Le garde redirige vers `/auth` et supprime un token invalide.
- Les erreurs HTTP, y compris serveur inaccessible, sont affichées de façon explicite.
- L'inscription affiche une confirmation de succès si l'API renvoie un token valide.

## Démarrage
```powershell
npm ci
npm start
```

Frontend : http://localhost:8080

Le backend doit écouter sur http://localhost:5050. Si les réponses Swagger de `/auth/login` ou `/auth/me` utilisent des noms de champs différents, adapter les schémas à leurs réponses réelles.
