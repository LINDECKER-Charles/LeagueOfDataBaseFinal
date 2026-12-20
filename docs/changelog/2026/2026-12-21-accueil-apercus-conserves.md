---
date: 2026-12-21
type: fix
scope: front
title: L'accueil garde ses aperçus quand leur rafraîchissement échoue
summary: Juste après un patch, l'accueil pouvait vider ses quatre aperçus si leur seconde lecture échouait. Il garde désormais ce qu'il affichait.
tags: [seo, accueil]
---

## Ce qui change

Après la sortie d'un patch, l'accueil relit ses aperçus (champions, objets, runes, sorts) pour
remplacer les images encore en préparation. Si cette relecture échouait, les aperçus
disparaissaient. Ils restent maintenant tels qu'ils étaient affichés.

## Pourquoi

Les moteurs de recherche affichent l'accueil sans pouvoir lire les données du site : chez eux
la relecture échoue toujours, et l'accueil se vidait de ses aperçus et de leurs liens dans les
heures qui suivent chaque patch.

## Technique

- `injectRefreshedSections` : une section dont la relecture n'a rien rapporté (`preview` nul)
  garde celle que la route avait résolue ; les autres prennent la relecture.
- Même classe de défaut que `/trends` : un appel `/api/` fermé par `robots.txt` ne doit jamais
  retirer du contenu rendu par le serveur.
