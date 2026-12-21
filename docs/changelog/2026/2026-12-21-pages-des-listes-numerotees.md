---
date: 2026-12-21
type: feat
scope: front
title: Les listes numérotent leurs pages
summary: Sous chaque liste, un lien par page permet d'atteindre n'importe quelle page en un clic.
tags: [catalogue, seo]
---

## Ce qui change

Sous la grille des champions, des objets, des runes et des sorts d'invocateur, chaque page de
la liste a désormais son numéro. Un clic mène directement à la page voulue, au lieu d'avancer
de page en page, et la page revient en haut. Les filtres choisis sont conservés.

## Technique

Chaque entité est à deux clics d'une liste au lieu d'une chaîne de liens « suivant » : 15
pages à suivre pour les champions, 72 pour les objets, là où les moteurs de recherche
abandonnent bien avant. Les liens sont de vrais `<a href>` rendus par le serveur
(`lodb-page-index`), sous la grille.

La première page des listes d'un ancien patch est servie par le stockage des pages pré-rendues,
avec le bundle de son rendu : elle reçoit le pager à la prochaine passe sur une epoch neuve.
Ses pages suivantes, rendues à la demande, l'ont déjà.
