---
date: 2026-12-11
type: feat
scope: front
title: Des descriptions plus complètes dans les résultats de recherche
summary: Chaque page donne aux moteurs de recherche une description plus riche dans sa langue, rôles et sorts d'un champion, statistiques et prix d'un objet, runes clés d'une branche.
tags: [seo, i18n]
---

## Ce qui change

Sous le titre d'une page dans Google ou Bing, la description dit désormais ce qu'on y trouve
avec les mots que les joueurs cherchent : le titre, les rôles et les sorts d'un champion, les
statistiques et le prix d'un objet, les runes clés d'une branche, le niveau de déblocage d'un
sort d'invocateur. Les 21 langues du site ont leur propre texte, écrit pour la langue.

## Pourquoi

Bing signalait des descriptions trop courtes (86 à 99 caractères en anglais, moins encore en
chinois), alors que la Chine apporte l'essentiel de ses clics.

## Technique

- Chaque fiche propose ses descriptions de la plus riche à la plus courte
  (`DescriptionCandidates`) ; `fitDescription` garde la première qui tient en 160 caractères
  derrière son amorce (les changements du patch, pour un ouvreur), sinon la plus courte.
- Nouvelles clés `seo` : `champion.detail.description_abilities` et `description_short`,
  `item.detail.description_short`, `rune.detail.description_keystones`,
  `summoner.detail.description_short` ; textes de l'accueil, des listes, des tendances, du don
  et des pages légales réécrits vers 150 caractères, dans les 21 langues.
- Mesuré sur le patch courant : description médiane de 146 caractères pour les champions
  (158 au plus), de 145 pour les objets ; deux à trois statistiques tiennent pour la plupart
  des objets.
- Rôles nommés par `facet.champion.roles.*` dans l'ordre de Data Dragon (rôle principal
  d'abord) ; zh_CN inverse `name` et `title` (épithète, puis nom), d'où l'ordre des gabarits
  zh-hans.
- `npm run test:i18n` exige désormais ces clés dans chaque langue, avec les paramètres de
  l'anglais.
- Les anciens patchs servis du stockage gardent leur ancienne description jusqu'à une passe
  de précalcul sur une nouvelle epoch.
