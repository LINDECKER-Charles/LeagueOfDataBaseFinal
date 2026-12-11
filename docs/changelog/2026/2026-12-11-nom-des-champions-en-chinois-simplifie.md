---
date: 2026-12-11
type: fix
scope: front
title: En chinois simplifié, le titre d'une fiche champion donne aussi son nom
summary: L'onglet et les résultats de recherche d'une fiche champion en chinois simplifié affichent l'épithète et le nom du champion, comme 皮城女警 凯特琳.
tags: [seo, i18n]
---

## Ce qui change

En chinois simplifié, le titre d'une fiche champion ne donnait que son épithète (皮城女警).
Il donne désormais l'épithète et le nom (皮城女警 凯特琳), les deux mots que les joueurs
cherchent.

## Technique

- Data Dragon zh_CN inverse `name` et `title` : `name` porte l'épithète, `title` le nom.
- `champion.detail.title` reçoit `title` dans toutes les langues ; seul le gabarit zh-hans
  s'en sert (`{{ name }} {{ title }}（LoL 英雄）`).
