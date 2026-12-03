---
layout: "editorial_article"
lang: "ru"
permalink: "/ru/articles/lean-vs-stocksharp-csharp/"
title: "LEAN и StockSharp для алготрейдинга на C#"
description: "Сравниваем C#-интеграцию, реплей и обработку сделок с общим тестом комиссии и шага лота."
author: "gromo-zeka"
topic: "software"
editorial_order: 5
reviewed: "2026-12-03"
software_screens: [{"key": "quantconnect", "product": "QuantConnect"}, {"key": "stocksharp", "product": "StockSharp Designer"}]
worked_example: {"title": "Портфель после покупки и продажи по 51 000 USD", "columns": ["Случай", "Доступно BTC", "Продано BTC", "Остаток BTC", "Деньги, USD", "Капитал минус старт, USD"], "equation": "\\begin{gathered}Q_{\\mathrm{sell}}=h\\left\\lfloor\\frac{Q-F_{\\mathrm{base}}}{h}\\right\\rfloor\\\\E=C_{\\mathrm{end}}+P_{\\mathrm{mark}}Q_{\\mathrm{remain}}\\end{gathered}", "expression": "Subtract any base-asset fee before rounding the sell size down. Equity adds marked inventory to cash."}
---

Команда C# может начать с модели алгоритма LEAN или встроить торговую логику в .NET-приложение через коннектор. В обоих случаях сначала стоит проверить, как сообщение о сделке, валюта комиссии и доступный объём попадают в журнал портфеля. Один проверенный маршрут заявки помогает принять решение лучше общего списка интеграций.

| Что сравнить | LEAN | StockSharp |
| --- | --- | --- |
| Точка входа | Стратегия работает в модели алгоритма. Сделки можно сверять в `OnOrderEvent` по соответствующей заявке. | Выберите коннектор и используйте его интерфейсы рыночных данных и торговли. |
| Прогон по истории | Зафиксируйте набор данных, модель брокера и режим корректировки цен. | Настройте историческое хранилище и воспроизведение через `HistoryEmulationConnector`. Проверьте источник и параметры эмуляции. |
| Подготовка к запуску | Проверьте поля заявок и денежные остатки в выбранной брокерской интеграции. | Проверьте преобразование символов, объёмов, комиссий и данные после повторного подключения. |

[События заявок в LEAN](https://www.quantconnect.com/docs/v2/writing-algorithms/trading-and-orders/order-events) · [Режимы корректировки LEAN](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) · [Коннекторы StockSharp](https://doc.stocksharp.com/en/topics/api/connectors) · [Эмуляция на истории](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## Сохраните единицы измерения до конвертации

В эталонный журнал входят ID сделки и заявки, время площадки и получения, объём со знаком, цена, сумма и валюта комиссии. Храните исходный символ и его внутреннее соответствие. Если комиссия списывается в BTC, она сразу уменьшает количество BTC, доступное для продажи. Для отчёта можно пересчитать комиссию в доллары, а для портфеля нужно сохранить списание в BTC. Используйте десятичные числа для расчёта комиссий и шага лота.

На выбранном коннекторе прогоните одну сделку в тестовой среде или воспроизведите сохранённые события. Сведите журнал каждого движка к одним и тем же полям. Прежде чем сравнивать итоги, проверьте остаток позиции после каждой операции.

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## Сверяем один расчёт в Python и C#

{% include editorial_example.html %}

Учебный прогон покупает 0,10 BTC по 50 000 USD и оценивает выход по 51 000. Ставка комиссии 0,10%, на выходе всегда в долларах. В варианте A при входе списывается 5 USD, поэтому продать можно все 0,10 BTC. В B площадка списывает 0,0001 BTC, для выхода доступно 0,0999 BTC. В C действует такой же сбор, но шаг объёма 0,001 BTC. Продать можно 0,099 BTC. Остаток 0,0009 BTC оценивается в 45,90 USD.

В строке с меньшей продажей итоговый капитал чуть выше, поскольку с открытого остатка ещё не брали комиссию за выход. Для проверки реализованной прибыли и полного закрытия добавьте отдельный тест ликвидации.

{% include editorial_example_code.html %}

[Версия стенда на C#](/assets/downloads/editorial/lean-vs-stocksharp-csharp.cs) использует `decimal` и проверяет те же числа. Запуск на .NET 10 — `dotnet run --file lean-vs-stocksharp-csharp.cs`. Оба скрипта проверяют учёт независимо от торговых платформ. [Сверка частичных исполнений](/ru/articles/partial-fills/) · [Подборка платформ по задачам](/ru/articles/best-algorithmic-trading-software-2026/).
