---
date: 2026-12-11
type: fix
scope: front
title: Les rôles des champions s'affichent dans votre langue
summary: Le filtre par rôle de la liste des champions nomme les rôles dans 17 langues de plus, avec les noms officiels du jeu.
tags: [i18n]
---

## Ce qui change

Dans la liste des champions, le filtre par rôle (Combattant, Tank, Mage, Assassin, Tireur,
Support) restait en anglais hors du français. Il reprend désormais les noms du jeu en
allemand, chinois, coréen, japonais, russe et dans les autres langues du site.

## Technique

- Clés `facet.champion.roles.*` ajoutées aux catalogues racine de cs, de, el, es, hu, it,
  ja, ko, pl, pt, ro, ru, th, tr, vi, zh-hans et zh-hant, avec les noms de `language.json`
  de Data Dragon (cs mis en capitale, Data Dragon l'écrivant en minuscules).
- ar et id gardent le repli anglais : Data Dragon y nomme les rôles en anglais.
