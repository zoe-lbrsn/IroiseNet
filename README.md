# Iroise Net – Sprint 1

Objectif : Gertrude ouvre l'application en ligne, voit les collectes de la rade sur une carte, consulte leur détail et s'inscrit.

Stack : Vite + React, Supabase (base + auth), Leaflet / OpenStreetMap, Vercel.

## Contenu du sprint
| ID | Où dans le code |
|----|-----------------|
| T1 | `package.json`, `vite.config.js`, `.env.example` |
| US1 | `src/Auth.jsx` (e-mail + mot de passe) |
| US3 | `src/MapView.jsx` + liste dans `src/App.jsx` (triée par date) |
| US4 | `src/EventDetail.jsx` |
| US5 | `toggle()` dans `src/App.jsx` (inscription / désinscription, compteur mis à jour) |
| Bonus US2 | `src/EventForm.jsx` (sans gestion des droits) |

## Mise en route (dans cet ordre)
1. **Otniel – Supabase**
   - Créer le projet, puis SQL Editor : coller et lancer `supabase/schema.sql` (tables, droits d'accès RLS, 5 collectes de test).
   - Authentication > Providers > Email : **désactiver « Confirm email »**, sinon l'inscription bloque.
   - Settings > API : transmettre à Nolan l'URL du projet et la clé `anon`.
2. **Nolan – dépôt et déploiement**
   - Créer le dépôt GitHub, y mettre ce dossier, inviter l'équipe.
   - Copier `.env.example` en `.env.local` et remplir les deux valeurs.
   - `npm install` puis `npm run dev` pour tester en local.
   - Vercel : importer le dépôt, ajouter les deux variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (Settings > Environment Variables), déployer.
3. **Chacun** : une branche par story, merge sur `main` avant la minute 45, puis vérifier l'URL Vercel.

## Démo (rôle Gertrude)
Ouvrir l'URL → trouver une collecte sur la carte → voir le détail → créer un compte → s'inscrire → le compteur passe à +1.

## À savoir
- Les coordonnées des 5 collectes de test sont approximatives : vérifiez-les sur la carte et corrigez-les en base si besoin.
- Pas de droits d'organisateur dans ce sprint : tout utilisateur connecté peut créer une collecte (US11/US12 viennent plus tard).
- Les tuiles viennent de tile.openstreetmap.org : à ne pas utiliser en production à grande échelle (voir leur politique d'usage).
