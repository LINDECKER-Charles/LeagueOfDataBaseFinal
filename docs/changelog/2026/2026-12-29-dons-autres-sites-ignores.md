---
date: 2026-12-29
type: fix
scope: back
title: Les dons faits à d'autres sites ne comptent plus comme dons à LoDB
summary: Le total des dons ne compte plus que les dons faits sur League of Database.
tags: [donations, stripe, billing]
---

## Ce qui change

Le total des dons et la liste des donateurs ne comptent plus que les dons faits depuis la page
de don de League of Database. Un don fait à un autre projet du même auteur n'y apparaît plus
comme un don anonyme.

## Pourquoi

Un don de 10 € fait à un autre projet le 22 décembre 2026 est aussi apparu comme un don
anonyme à League of Database.

## Technique

- Le compte Stripe est partagé par plusieurs sites : chaque webhook reçoit les
  `checkout.session.completed` de tous. `CheckoutKinds.Of` prenait toute session sans `kind`
  pour un don ; un don exige désormais `source: lodb-donate` (avec `kind: donation`, ou sans
  `kind` pour les sessions antérieures aux kinds, qui portaient déjà cette source).
- Une session d'un autre site est acquittée sans écriture (ni `donations`, ni
  `stripe_checkout`) et journalisée `billing.checkout.foreign` en Information, pour ne pas
  remplir les Warning de `billing.checkout.unknown_kind` à chaque paiement d'un autre site.
- La ligne déjà enregistrée en prod reste à retirer à la main.
