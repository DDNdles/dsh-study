<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.14

[中文](../../README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · Français · [Português](README.pt.md) · [Русский](README.ru.md)

[01 Révisions](#part-1) · [02 Prérequis](#part-2) · [03 Aperçu et export](#part-3) · [04 Première banque](#part-4) · [05 Vérification](#part-5)

Recherchez des questions, révisez vos erreurs et exportez des examens en PDF ou des diapositives en PPTX. Aide IA avec /study.

<p align="center"><img src="../../docs/preview.svg" width="640" alt="Révisions et examens" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## Révisions

Filtrez les questions par thème et créez un examen sans IA. Avec `/study`, demandez de l’aide pour sélectionner les questions. L’interface est en chinois.

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## Prérequis

Utilisez DSH 0.3.0-rc.1 et la version de Node.js indiquée dans le manifeste. La mise à jour conserve l’index SQLite FTS5.

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## Aperçu et export

Si le PDF reste vide, passez au format HTML. Vous pouvez imprimer le HTML sans XeLaTeX. Le PPTX contient toutes les diapositives.

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## Première banque

Dans « 题库管理 », ajoutez le dossier d’exemple comme source locale. Le paquet ne contient que des exemples.

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## Vérification

Une fois les dépendances disponibles, lancez la compilation et les tests. La vérification facultative du profil ne modifie aucun fichier.

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
