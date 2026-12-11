---
date: 2026-12-11
type: fix
scope: front
title: Les titres longs ne sont plus coupés dans les résultats de recherche
summary: Une page dont le titre dépasserait 70 caractères avec le nom du site le laisse tomber, pour que ses propres mots restent lisibles dans Google et Bing.
tags: [seo]
---

## Ce qui change

Le titre d'une page se termine par « — League Of Data Base ». Sur un ancien patch, il nomme
aussi les patchs de l'état (« Warmog's Armor, LoL item (patches 8.24.1 to 9.2.1) — League Of
Data Base », 72 caractères) : Bing le signalait comme trop long et les moteurs le coupent.
Au-delà de 70 caractères, le titre laisse désormais tomber le nom du site et garde les mots de
la page. C'est le cas d'environ un ancien patch sur deux en anglais (15 sur 30 tirés au
hasard), presque jamais en chinois, en japonais ou en coréen.

## Technique

- `pageTitle` (format `site`) n'ajoute le nom du site que si le tout tient en 70 caractères
  (`RESULT_TITLE_LENGTH`), la limite du rapport SEO de Bing.
- Les anciens patchs servis du stockage gardent leur ancien titre jusqu'à ce qu'une passe de
  précalcul les rende de nouveau.
