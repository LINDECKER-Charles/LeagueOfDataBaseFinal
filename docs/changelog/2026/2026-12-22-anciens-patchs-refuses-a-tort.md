---
date: 2026-12-22
type: fix
scope: infra
title: Les pages des anciens patchs ne sont plus refusées à tort
summary: Une lenteur passagère du stockage ne bloque plus toutes les pages des anciens patchs, et le site tient mieux les pics de visites.
tags: [disponibilite, anciens-patchs]
---

## Ce qui change

Les pages des anciens patchs s'affichent même quand notre stockage met parfois trop de temps à
répondre. Avant, une seule lenteur suffisait à refuser les autres pages pendant quelques secondes,
avec un message « Service Unavailable ».

Le site encaisse aussi mieux les pics de visites, comme celui du 22 décembre qui l'a rendu en
partie indisponible pendant trois minutes.

## Technique

- `lodb_pages_store` : `max_fails=0`, un échec ne renvoie au SSR que la page demandée ;
  `keepalive` 32.
- nginx : `worker_connections` 4096, `worker_rlimit_nofile` 8192, quota de 0,5 cœur.
- ADR 0011, amendement du 2026-12-22. Test : `nginx-pages-store-failures.test.mjs`.
