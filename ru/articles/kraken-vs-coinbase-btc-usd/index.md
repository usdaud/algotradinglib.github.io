---
layout: editorial_article
lang: ru
permalink: /ru/articles/kraken-vs-coinbase-btc-usd/
title: "Kraken Pro и Coinbase Advanced на BTC/USD"
description: "Сравнение двух стаканов BTC/USD с учётом спреда, глубины и комиссий аккаунта."
author: gromo-zeka
topic: platforms
editorial_order: 2
reviewed: "2026-12-03"
---
Обе площадки дают спотовый стакан в долларах. Снимки одной пары можно сравнить за один момент времени, а комиссию взять из тарифа соответствующего аккаунта.

| Поле | Kraken | Coinbase Advanced |
| --- | --- | --- |
| Пара в запросе | `XBTUSD` | `BTC-USD` |
| Стакан | Цена и количество в строках `asks` и `bids` | Объекты с `price` и `size` внутри `pricebook` |
| Пример запроса | [Kraken Depth](https://api.kraken.com/0/public/Depth?pair=XBTUSD&count=5) | [Coinbase Product Book](https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=BTC-USD&limit=5) |

## Сравни одну условную заявку

Получай два снимка параллельно и записывай время приёма в UTC. Выбери допустимый разрыв между снимками заранее. Спред в базисных пунктах — разность ask и bid, делённая на середину между ними и умноженная на 10 000. Для покупки одного и того же объёма BTC последовательно выбирай доступное количество от лучшего ask вверх. Средняя цена — сумма произведений цены на количество, делённая на исполненное количество. Отдельно записывай ситуации, когда предоставленной глубины мало.

Пусть в примере bid равен 59 990, ask равен 60 010. Спред около 3,33 б. п. Если на лучшем ask доступно 0,02 BTC, а оставшиеся 0,03 BTC можно купить по 60 025, средняя цена заявки на 0,05 BTC составит 60 019. Сравни её с серединой стакана в момент решения.

Повтори выборку в заданные часы UTC и посчитай медиану, хвост распределения, число успешных и отброшенных замеров. Прибавь комиссию тейкера в той же валюте. Для пассивной заявки смотри отдельно на вероятность и время исполнения. [Описание Kraken Depth](https://docs.kraken.com/api-reference/market-data/get-order-book) · [Описание Coinbase Product Book](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book)

[Как посчитать стоимость одного исполнения на разных биржах](/ru/articles/compare-exchange-trading-costs/).
