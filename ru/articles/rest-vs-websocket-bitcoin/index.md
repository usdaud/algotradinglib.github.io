---
layout: editorial_article
lang: ru
permalink: /ru/articles/rest-vs-websocket-bitcoin/
title: "REST и WebSocket на котировках BTC"
description: "Сравни разовый тикер Kraken BTC/USD и подписку на обновления одного поля цены."
author: gromo-zeka
topic: execution
editorial_order: 1
reviewed: "2026-12-03"
---
REST-тикер даёт снимок при запуске клиента или открытии страницы. Подписка WebSocket передаёт изменения по открытому соединению. Для проверки возьми одну площадку, пару и одинаковое поле цены.

## Запусти два публичных запроса

Открой [REST-тикер Kraken BTC/USD](https://api.kraken.com/0/public/Ticker?pair=XBTUSD). Первое значение массива `c` — цена последней сделки. Для WebSocket v2 подключись к `wss://ws.kraken.com/v2` и отправь подписку.

```json
{"method":"subscribe","params":{"channel":"ticker","symbol":["BTC/USD"],"event_trigger":"trades"}}
```

Сохрани подтверждение подписки и поле `last`. В двух API разные обозначения пары, поэтому внутри клиента приведи их к `BTC/USD`. REST возвращает снимок, подписка может показать промежуточные изменения. Для подсчёта отдельных сделок нужен торговый канал с идентификаторами. [REST-тикер Kraken](https://docs.kraken.com/api-reference/market-data/get-ticker-information) · [Тикер WebSocket v2](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/ticker)

## Сверь доставку данных

В коротком замере опрашивай REST с допустимым интервалом и одновременно записывай поток. Сохрани время и поле каждой записи. Если между опросами было две сделки, следующий REST-запрос может отразить только последнюю цену. На число сообщений влияют смысл подписки и пакетная доставка. Время ответа REST сравнивай отдельно от времени первого обновления WebSocket.

Для потока, от которого зависит стратегия, проверь свежесть, восстановление соединения и повторную синхронизацию. [Восстановление подписок после обрыва](/ru/articles/websocket-reconnect/).
