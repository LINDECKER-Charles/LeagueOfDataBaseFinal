---
date: 2026-12-21
type: fix
scope: front
title: La page des tendances et les profils publics redeviennent lisibles par Google
summary: Google affichait encore une page d'erreur à la place des tendances et des profils publics, et les écartait de ses résultats. Il voit désormais la vraie page.
tags: [seo]
---

## Ce qui change

Google affiche chaque page comme un visiteur avant de la retenir, mais sans pouvoir lire les
données du site. La page des tendances et les profils publics lui apparaissaient alors comme
une page d'erreur, malgré un premier correctif le 11 décembre. Ils gardent maintenant leur
contenu, quel que soit le moteur qui les affiche.

## Pourquoi

Le premier correctif supposait qu'une lecture interdite se terminait sans réponse, ce qui est
vrai d'un navigateur. Le moteur de Google, lui, répond par un code d'erreur : la page tombait
encore en erreur chez lui, et seulement chez lui.

## Technique

- `hydrationFallbackInterceptor` : le navigateur reprend la réponse embarquée par le serveur
  dès que la sienne ne dit rien de la page : statut 0, 5xx, 408, 429 et 499. Seul un refus de
  l'API (les autres 4xx) passe tel quel.
- 499 « Client Closed Request » est ce que le moteur de rendu de Google donne à une requête
  que `robots.txt` (`Disallow: /api/`) lui interdit : relevé dans la console JavaScript du
  test en direct de la Search Console sur `/en/trends` le 2026-12-20 (page rendue : « Something
  went wrong », `noindex`, sans canonique ; HTML du serveur correct).
- Reproduit hors de Google par un Chromium qui répond 499 à `/api/` : sur 28 types de pages
  de la prod, seule `/trends` basculait ; les 27 autres gardent leur tête et leur contenu.
- E2E : `trends/trends.spec.ts` répond désormais 499, `profile/profile.spec.ts` garde la
  requête interrompue (statut 0).
