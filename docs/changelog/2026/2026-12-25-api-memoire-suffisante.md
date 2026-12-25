---
date: 2026-12-25
type: fix
scope: infra
title: Moins de brèves coupures du site
summary: Le serveur du site a plus de mémoire, ce qui doit éviter de brèves coupures comme celle du 25 décembre.
tags: [disponibilite]
---

## Ce qui change

Le serveur qui fournit les données du site a plus de mémoire. Il s'arrêtait parfois quand il en
manquait, puis redémarrait seul : pendant quelques secondes, des pages affichaient une erreur.
C'est arrivé trois fois en décembre, la dernière le 25.

## Technique

- `api` : limite de 1152 à 1536 Mio, tas managé plafonné à 864 Mio (`DOTNET_GCHeapHardLimit`),
  sa valeur implicite jusqu'ici (75 % de l'ancienne limite).
- Pics relevés en production : 849 Mio de tas, 494 Mio pour le reste du processus, 52 Mio hors
  processus, soit 1395 Mio s'ils tombent ensemble.
- Test : `tools/compose/test/served-overlays.test.mjs`.
