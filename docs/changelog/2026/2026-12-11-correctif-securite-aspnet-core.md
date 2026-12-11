---
date: 2026-12-11
type: fix
scope: back
title: Correctif de sécurité du serveur de données
summary: Le serveur qui répond aux pages et aux applications passe sur la version corrigée de son socle, qui fermait une faille permettant de le rendre indisponible.
tags: [securite, disponibilite]
---

## Ce qui change

Le serveur de données du site et des applications tourne sur la dernière version corrigée de
son socle. Rien ne change à l'usage.

## Pourquoi

Une faille publiée le 10 décembre permettait à un tiers de rendre ce serveur indisponible,
donc le site avec lui.

## Technique

- CVE-2026-136581 (GHSA-47j5-f64q-w7xc), déni de service d'ASP.NET Core, corrigé en 10.0.16 :
  runtime `Microsoft.AspNetCore.App` et `Microsoft.AspNetCore.Identity.EntityFrameworkCore`.
- `Directory.Packages.props` : la série 10.0.13 passe en 10.0.16 (ASP.NET Core, EF Core,
  `Microsoft.AspNetCore.Mvc.Testing`) ; `System.Security.Cryptography.Pkcs` suit, que
  `Microsoft.AspNetCore.DataProtection` 10.0.16 exige (NU1109 sinon).
- `docker/api/Dockerfile` : images `sdk:10.0` (SDK 10.0.405) et
  `aspnet:10.0-noble-chiseled-extra` épinglées sur leurs condensats en runtime 10.0.16.
- L'audit NuGet classait l'avis en erreur (NU1902) : la restauration de la CI échouait.
