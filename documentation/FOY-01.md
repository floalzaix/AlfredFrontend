# FOY-01 — Création d'un foyer

- Route authentifiée : `POST /api/households`
- Corps : `{ "name": "Maison principale" }`
- Nom obligatoire après trim, 100 caractères maximum.
- Le créateur est ajouté à `HouseholdMembers` avec `Role = Admin` dans la même transaction.
- Le rôle est porté par l'association foyer/utilisateur, et non par le rôle global du JWT.
- Les rôles du foyer sont `Admin` et `Member`.

Une requête sans nom, vide ou composée uniquement d'espaces renvoie HTTP 400.
