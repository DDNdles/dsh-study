<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.13

[中文](../../README.md) · [English](README.en.md) · 日本語 · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Português](README.pt.md) · [Русский](README.ru.md)

[01 学習方法](#part-1) · [02 動作環境](#part-2) · [03 プレビューと出力](#part-3) · [04 最初の問題集](#part-4) · [05 検証](#part-5)

問題の検索、間違えた問題の復習、試験用 PDF と解説用 PPTX の作成に対応。/study で AI に相談できます。

<p align="center"><img src="../../docs/preview.svg" width="640" alt="学習と試験作成" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## 学習方法

単元を指定してモデルを使わずに試験を作成できます。AI に選問を依頼するには `/study` を使います。画面の表示は中国語です。

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## 動作環境

DSH 0.3.0-rc.1 とマニフェストに記載の Node.js が必要です。更新後も SQLite FTS5 の索引を引き継ぎます。

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## プレビューと出力

PDF が表示されない場合は HTML に切り替えてください。XeLaTeX がなくても HTML を印刷できます。全スライドは PPTX で確認できます。

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## 最初の問題集

「题库管理」でサンプルのディレクトリをローカルの問題集として追加します。同梱するのは例題のみです。

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## 検証

依存関係の準備後にビルドとテストを実行します。任意のプロファイル確認はファイルを変更しません。

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
