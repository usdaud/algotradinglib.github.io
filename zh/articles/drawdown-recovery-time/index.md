---
layout: editorial_article
lang: zh
permalink: /zh/articles/drawdown-recovery-time/
title: "如何计算回撤恢复时间"
description: "区分从高点开始、从谷底开始以及仍未完成的回撤区间。"
author: gromo-zeka
topic: risk
editorial_order: 2
reviewed: "2026-12-03"
---
权益回到此前高点时完成恢复。报告应注明从高点还是谷底起算，以及单位是观测间隔、日历时间还是交易时段。

## 跟踪一次已完成的恢复

图中初始权益为 100、120、90、105、130。下跌前高点在第二个观测，谷底在第三个，第五个恢复。从高点到恢复用了 3 个间隔，从谷底起算是 2 个。第四个点时已持续 2 个间隔，最终长度仍未知。

{% include formula_chart.html id="equity-drawdown" %}

将滑块移到第四个点再到第五个点。计算器以达到上次高点作为恢复。下跌前高点曾多次出现时，使用最近那次。最长已完成恢复只统计所选样本中达到高点的区间。

若样本结束时还低于峰值，单独报告开放区间持续到目前的时间。比较策略时统一时间单位，并同时给出深度与持续时间。[计算最大回撤](/zh/articles/maximum-drawdown-equity/)。
