<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.14

[中文](../../README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · Português · [Русский](README.ru.md)

[01 Estudos](#part-1) · [02 Requisitos](#part-2) · [03 Prévia e exportação](#part-3) · [04 Primeiro banco](#part-4) · [05 Verificação](#part-5)

Pesquise questões, revise erros e exporte provas em PDF ou apresentações em PPTX. Use /study para obter ajuda da IA.

<p align="center"><img src="../../docs/preview.svg" width="640" alt="Estudos e provas" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## Estudos

Filtre questões por assunto e monte uma prova sem IA. Use `/study` para pedir ajuda na seleção. A interface está em chinês.

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## Requisitos

Use o DSH 0.3.0-rc.1 e a versão do Node.js indicada no manifesto. A atualização preserva o índice SQLite FTS5.

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## Prévia e exportação

Se o PDF ficar em branco, alterne para HTML. É possível imprimir o HTML sem XeLaTeX. O PPTX inclui todos os slides.

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## Primeiro banco

Em “题库管理”, adicione a pasta de exemplo como fonte local. O pacote inclui apenas questões de exemplo.

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## Verificação

Com as dependências disponíveis, execute a compilação e os testes. A verificação opcional do perfil é somente leitura.

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
