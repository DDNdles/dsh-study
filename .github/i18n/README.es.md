<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.14

[中文](../../README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · Español · [Français](README.fr.md) · [Português](README.pt.md) · [Русский](README.ru.md)

[01 Estudio](#part-1) · [02 Requisitos](#part-2) · [03 Vista previa y exportación](#part-3) · [04 Primer banco](#part-4) · [05 Verificación](#part-5)

Busca preguntas, repasa errores y exporta exámenes en PDF o diapositivas en PPTX. Usa /study para pedir ayuda a la IA.

<p align="center"><img src="../../docs/preview.svg" width="640" alt="Estudio y exámenes" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## Estudio

Filtra preguntas por tema y prepara un examen sin IA. Usa `/study` para pedir ayuda con la selección. La interfaz está en chino.

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## Requisitos

Usa DSH 0.3.0-rc.1 y la versión de Node.js indicada en el manifiesto. La actualización conserva el índice SQLite FTS5.

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## Vista previa y exportación

Si el PDF aparece en blanco, cambia a HTML. Puedes imprimir el HTML sin XeLaTeX. El PPTX contiene todas las diapositivas.

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## Primer banco

En «题库管理», añade la carpeta de ejemplo como fuente local. El paquete solo incluye preguntas de ejemplo.

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## Verificación

Con las dependencias disponibles, compila y ejecuta las pruebas. La comprobación opcional del perfil es de solo lectura.

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
