---
date: 2026-12-11
type: feat
scope: front
title: Des descriptions plus complètes dans les résultats de recherche
summary: Chaque page donne aux moteurs de recherche une description plus riche dans sa langue, de 120 à 160 caractères, rôles et sorts d'un champion, statistiques et prix d'un objet, runes clés d'une branche.
tags: [seo, i18n]
---

## Ce qui change

Sous le titre d'une page dans Google ou Bing, la description dit désormais ce qu'on y trouve
avec les mots que les joueurs cherchent : le titre, les rôles et les sorts d'un champion, les
statistiques et le prix d'un objet, les runes clés d'une branche, le niveau de déblocage d'un
sort d'invocateur. L'accueil, l'à-propos, la FAQ, les sources des données, l'API,
l'historique des patchs et les changements d'un patch ont aussi une description complète. Les
21 langues du site ont leur propre texte, écrit pour la langue.

## Pourquoi

Bing signalait des descriptions trop courtes (86 à 99 caractères en anglais, 41 à 78 en
chinois) et conseille 150 à 160 caractères, alors que la Chine apporte l'essentiel de ses
clics.

## Technique

- Chaque fiche propose ses descriptions de la plus riche à la plus courte
  (`DescriptionCandidates`) ; `fitDescription` garde la première qui tient en 160 caractères
  derrière son amorce (les changements du patch, pour un ouvreur), sinon la plus courte.
  Quand même la plus courte n'y tient pas, l'amorce nomme moins de champs (trois, deux, puis
  un, `changeSummariesOf`) : sans cela, une amorce allemande de 71 caractères menait Annie en
  12.18.1 à 163 caractères.
- Nouvelles clés `seo` : `champion.detail.description_abilities` et `description_short`,
  `item.detail.description_short`, `rune.detail.description_keystones`,
  `summoner.detail.description_short` ; textes de l'accueil, des listes, des tendances, du don
  et des pages légales réécrits vers 150 caractères, dans les 21 langues.
- Entre 120 et 160 caractères aussi pour `base.description`, `data.description`
  (`editorial`), `description` et `changes.description` (`patches`), et dans `seo` pour
  `developers`, `about` et `about.faq` ; le journal (`changelog.meta`) et le profil public
  n'existent qu'en anglais et en français.
- Bing compte les caractères quelle que soit l'écriture : chinois, japonais et coréen visent
  aussi 120 caractères, en nommant ce que la page contient (filtres, sources, versions).
  Leurs variantes courtes passent de 34-53 à 82-99 caractères, pour l'ancien patch dont
  l'amorce ne laisse place qu'à elles. Sur 30 ouvreurs par langue tirés des sitemaps de
  l'historique, avec leur amorce réelle, la description finale tient entre 125 et 160
  caractères en chinois, japonais et coréen, entre 117 et 160 en anglais.
- Mesuré sur le patch courant : description médiane de 146 caractères pour les champions
  (158 au plus), de 145 pour les objets ; deux à trois statistiques tiennent pour la plupart
  des objets.
- Rôles nommés par `facet.champion.roles.*` dans l'ordre de Data Dragon (rôle principal
  d'abord) ; zh_CN inverse `name` et `title` (épithète, puis nom), d'où l'ordre des gabarits
  zh-hans.
- `npm run test:i18n` exige désormais ces clés dans chaque langue, avec les paramètres de
  l'anglais, ainsi que `base.description` et les descriptions de l'API, de l'à-propos et de
  la FAQ.
- Rendus en prod par le nouveau build, 11 ouvreurs d'anciens patchs : de 122 à 152
  caractères en anglais, de 129 à 145 en russe, en polonais et en chinois, de 132 à 163 en
  allemand avant la correction de l'amorce ci-dessus.
- Les anciens patchs servis du stockage gardent leur ancienne description jusqu'à ce qu'une
  passe de précalcul les rende de nouveau.
