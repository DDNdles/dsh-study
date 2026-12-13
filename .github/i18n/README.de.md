<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.13

[中文](../../README.md) · [English](README.en.md) · [日本語](README.ja.md) · Deutsch · [Español](README.es.md) · [Français](README.fr.md) · [Português](README.pt.md) · [Русский](README.ru.md)

[01 Lernen](#part-1) · [02 Voraussetzungen](#part-2) · [03 Vorschau und Export](#part-3) · [04 Erste Aufgabensammlung](#part-4) · [05 Prüfung](#part-5)

Aufgaben suchen, Fehler wiederholen und Prüfungen als PDF oder Folien als PPTX exportieren. KI-Hilfe über /study.

<p align="center"><img src="../../docs/preview.svg" width="640" alt="Lernen und Prüfungen" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## Lernen

Aufgaben nach Themen filtern und ohne KI eine Prüfung erstellen. Mit `/study` hilft die KI bei der Auswahl. Die Oberfläche ist auf Chinesisch.

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## Voraussetzungen

DSH 0.3.0-rc.1 und die im Manifest angegebene Node.js-Version verwenden. Der SQLite-FTS5-Index bleibt beim Update erhalten.

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## Vorschau und Export

Bei leerer PDF-Vorschau zu HTML wechseln. HTML lässt sich ohne XeLaTeX drucken. Die PPTX-Datei enthält alle Folien.

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## Erste Aufgabensammlung

Unter „题库管理“ den Beispielordner als lokale Quelle hinzufügen. Das Paket enthält nur Beispielaufgaben.

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## Prüfung

Mit vorhandenen Abhängigkeiten den Build und die Tests ausführen. Der optionale Profilvergleich liest die Dateien nur.

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
