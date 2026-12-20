---
date: 2026-12-11
type: fix
scope: front
title: Les tendances et les profils publics restent lisibles par les moteurs de recherche
summary: Un moteur de recherche qui affiche la page des tendances ou un profil public voit la page elle-même, plus une page d'erreur.
tags: [seo]
---

## Ce qui change

Les moteurs de recherche affichent les pages comme un visiteur, mais sans lire les données du
site, qui leur sont fermées. La page des tendances et les profils publics tournaient alors à
la page d'erreur, que les moteurs écartent. Elles gardent désormais leur contenu.

## Pourquoi

Rendue comme le fait Google, la page des tendances finissait en page d'erreur exclue de
l'index, alors que le serveur l'avait rendue correctement.

## Technique

> **Remplacé le 2026-12-21** : le repli ne se limite plus au statut 0, que le moteur de rendu
> de Google ne produit pas (il répond 499). Voir
> `2026-12-21-tendances-lisibles-par-google.md`.

- `HYDRATION_FALLBACK` et `hydrationFallbackInterceptor` (`core/http/interceptors/`) : le
  serveur embarque sa réponse dans l'état de la page ; le navigateur la prend une fois, si sa
  propre requête n'atteint pas l'API (statut 0). Un 4xx ou un 5xx passe tel quel.
- Posé sur `resolveTrends` et `resolvePublicProfile`, dont les réponses sont `no-store` : le
  cache de transfert d'Angular ne les embarque pas, et `robots.txt` ferme `/api/` aux robots.
- Constaté en prod le 2026-12-11 sur `/ar/trends` : HTML du serveur `index, follow`, puis
  page d'erreur (`noindex, nofollow`, sans canonique) une fois `/api/` bloqué.
- E2E : `trends/trends.spec.ts` et `profile/profile.spec.ts`, `/api/` coupé dans le navigateur.
