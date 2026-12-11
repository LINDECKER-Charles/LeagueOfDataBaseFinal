---
date: 2026-12-11
type: fix
scope: back
title: Les anciens patchs enfin lisibles par les moteurs de recherche
summary: Le plan du site regroupe les pages des anciens patchs de chaque langue en un seul fichier, que Google peut lire d'un coup.
tags: [seo, anciens-patchs]
---

## Ce qui change

Le plan du site, que lisent les moteurs de recherche, annonçait plus de 7 500 petits fichiers :
un par ancien patch et par langue. Il n'en annonce plus que deux par langue : les pages du
patch en cours, et l'historique complet des anciens patchs. Les fiches des anciens patchs et
leurs pages de changements peuvent ainsi être découvertes et apparaître dans les résultats.

## Pourquoi

Depuis fin octobre, Google n'avait lu aucun des fichiers annoncés : aucune page des anciens
patchs n'était découverte par ce chemin.

## Technique

- `/sitemap.xml` : les 21 `latest.xml`, puis les 21 `/sitemaps/{locale}/history-{n}.xml`
  (42 entrées au lieu de 7 581). L'historique liste, des versions couvertes passées de la plus
  ancienne à la plus récente, ce que listait chaque `{version}.xml`, 50 000 URL au plus par
  fichier ; chaque fichier est daté dans l'index par sa page la plus récente.
- `/sitemaps/{locale}/{version}.xml` reste servi, sans être annoncé ; un `history-{n}.xml`
  au-delà du dernier fichier ou mal formé répond 404.
- nginx : `LODB_SITEMAPS_RATE` passe de `1r/s` à `10r/s`, `LODB_SITEMAPS_BURST` de `20` à
  `50` (`docker/nginx/Dockerfile`, `compose.yaml`, banc de charge).
- Décision : ADR 0005, amendement du 2026-12-11 ; relevé : `seo-une-page-par-etat.md`, § 12.6.
