---
layout: editorial_article
lang: ru
permalink: /ru/articles/download-kraken-ohlcv-csv/
title: "Как выгрузить свечи Kraken в CSV"
description: "Выгрузка закрытых свечей BTC/USD или ETH/USD в CSV с временем UTC и проверкой результата."
author: gromo-zeka
topic: market-data
editorial_order: 1
reviewed: "2026-12-03"
---
Строка OHLCV хранит открытие, максимум, минимум, закрытие и объём в базовом активе. Для теста используй закрытые интервалы. Последняя строка ответа Kraken относится к ещё открытой свече и может измениться при повторном запросе. [Документация Kraken OHLC](https://docs.kraken.com/api-reference/market-data/get-ohlc-data)

## Создай файл со свечами

[Скачай kraken-ohlcv.py](/assets/downloads/kraken-ohlcv.py) и запусти из папки загрузок через Python 3.

```text
python kraken-ohlcv.py --pair XBTUSD --interval 1440 --output btc-usd-1d.csv
```

`XBTUSD` — обозначение BTC/USD, `1440` — дневной интервал в минутах. Для ETH/USD подставь `ETHUSD`, для четырёхчасовых свечей — `240`. Скрипт исключает последнюю строку, проверяет цены, объём и порядок времени, затем создаёт новый UTF-8 CSV. Без `--output` скрипт пишет CSV в стандартный поток.

Столбцы файла — `time_utc,open,high,low,close,volume_base,trades`. Время — **начало** интервала. Строка с отметкой 2 декабря 2026 года, 00:00 UTC описывает эти сутки. Закрытие становится доступно после окончания суток.

## Проверь границы выгрузки

Запрос 3 декабря 2026 года вернул 720 закрытых дневных свечей от 13 декабря 2024 года до 2 декабря 2026 года включительно. REST отдаёт ограниченное окно последних записей. Курсор `since` помогает получать свежие строки, а для давних периодов понадобится архив. Сохраняй каждую свечу по ключу из пары, интервала и времени UTC. [Архив свечей Kraken](https://support.kraken.com/articles/360047124832-downloadable-historical-ohlcvt-open-high-low-close-volume-trades-data)

Проверь шаг времени перед расчётом доходностей. Пропуск записи и известная свеча с нулевым объёмом несут разный смысл. [Как искать пропуски в OHLCV](/ru/articles/find-ohlcv-gaps/).
