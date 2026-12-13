<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-study" src="../assets/hero-en.svg" width="100%" />
</picture>

[![MIT](https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F)](../../LICENSE)
[![DSH 0.3.0-rc.1](https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F)](../../package.json)

<img src="../assets/logo-dsh.png" width="22" alt="DSH" /> DeepSeek Harness · dsh-study 0.1.14

[中文](../../README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Português](README.pt.md) · Русский

[01 Учёба](#part-1) · [02 Требования](#part-2) · [03 Просмотр и экспорт](#part-3) · [04 Первая база](#part-4) · [05 Проверка](#part-5)

Ищите задания, повторяйте темы и экспортируйте тесты в PDF или презентации в PPTX. Для помощи ИИ используйте /study.

<p align="center"><img src="../../docs/preview.svg" width="640" alt="Учёба и тесты" /></p>

<a id="part-1"></a>
<img alt="01" src="../assets/route-01.svg" width="100%" />

## Учёба

Выберите задания по теме и составьте тест без ИИ. Команда `/study` позволяет попросить ИИ подобрать задания. Интерфейс на китайском языке.

<a id="part-2"></a>
<img alt="02" src="../assets/route-02.svg" width="100%" />

## Требования

Используйте DSH 0.3.0-rc.1 и версию Node.js из манифеста. При обновлении индекс SQLite FTS5 сохраняется.

[package.json](../../package.json) · Node.js `^24.22.3 || >=26.13.1` · Cordis 4.2 · Schemastery 3.20 · React 19.3.1

<a id="part-3"></a>
<img alt="03" src="../assets/route-03.svg" width="100%" />

## Просмотр и экспорт

Если PDF не отображается, переключитесь на HTML. Для печати HTML не нужен XeLaTeX. Файл PPTX содержит все слайды.

<a id="part-4"></a>
<img alt="04" src="../assets/route-04.svg" width="100%" />

## Первая база

В разделе «题库管理» добавьте папку с примером как локальный источник. В комплект входят только примеры заданий.

[examples/sample-bank](../../examples/sample-bank/)

<a id="part-5"></a>
<img alt="05" src="../assets/route-05.svg" width="100%" />

## Проверка

Когда зависимости доступны, запустите сборку и тесты. Дополнительная проверка профиля не изменяет файлы.

```sh
npm run verify
npm run verify:profile -- --profile desktop --json
```
