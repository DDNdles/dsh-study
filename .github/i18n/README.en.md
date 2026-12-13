<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.13

[中文](../../README.md) · English · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Português](README.pt.md) · [Русский](README.ru.md)

[01 Study locally](#part-1) · [02 Requirements](#part-2) · [03 Preview and export](#part-3) · [04 First question bank](#part-4) · [05 Verification](#part-5)

Search question banks, schedule reviews and export PDF exams or PPTX lessons. Use /study for AI assistance.

<p align="center"><img src="../../docs/preview.svg" width="640" alt="Study & exams" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## Study locally

Filter questions by topic and build an exam without a model. Use `/study` in a conversation to ask for help choosing questions. The workspace labels are in Chinese.

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## Requirements

Use DSH 0.3.0-rc.1 and the Node.js runtime listed in the manifest. Upgrade in place to keep your SQLite FTS5 index.

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## Preview and export

If PDF preview is blank, switch to the HTML tab. Without XeLaTeX you can print the HTML version. Download the PPTX to see all slides.

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## First question bank

Open 题库管理 and select the sample directory as a local source. Only sample questions are included.

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## Verification

Build and run the tests from a checkout with dependencies available. The optional profile check compares files without changing the installation.

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
