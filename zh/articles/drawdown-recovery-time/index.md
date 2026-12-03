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
worked_example: {"title": "两个已恢复片段与一个尚未恢复片段", "columns": ["峰值编号", "谷底编号", "恢复编号", "峰值至恢复或样本末尾", "谷底至恢复", "深度，%"], "equation": "\\begin{gathered}T_{\\mathrm{peak}}=t_{\\mathrm{recover}}-t_{\\mathrm{peak}}\\\\ T_{\\mathrm{trough}}=t_{\\mathrm{recover}}-t_{\\mathrm{trough}}\\end{gathered}", "expression": "Recovery duration = recovery index minus peak or trough index. An open spell has no recovery index."}
---
权益回到此前高点时完成恢复。报告应注明从高点还是谷底起算，以及单位是观测间隔、日历时间还是交易时段。

## 跟踪一次已完成的恢复

图中初始权益为 100、120、90、105、130。下跌前高点在第二个观测，谷底在第三个，第五个恢复。从高点到恢复用了 3 个间隔，从谷底起算是 2 个。第四个点时已持续 2 个间隔，最终长度仍未知。

{% include formula_chart.html id="equity-drawdown" %}

将滑块移到第四个点再到第五个点。计算器以达到上次高点作为恢复。下跌前高点曾多次出现时，使用最近那次。最长已完成恢复只统计所选样本中达到高点的区间。

若样本结束时还低于峰值，单独报告开放区间持续到目前的时间。比较策略时统一时间单位，并同时给出深度与持续时间。[计算最大回撤](/zh/articles/maximum-drawdown-equity/)。

## 处理平台期、恰好恢复和未结束回撤

合成权益路径含 14 个等间距观测。首次下跌前两次到达 120，到第六项又回到 120。取最近一次等高的第 3 项为峰值，回到相同值就算恢复。脚本还找出每段的最低观测。谷底到恢复的时长比峰值到恢复少了下跌阶段。

{% include editorial_example.html %}

### 单独展示未完成的时长

最后一段从第 11 项的 135 开始，第 13 项到 121，样本结束于 128。经历三个间隔仍无恢复日期。表中记录已过的三个间隔，谷底到恢复留空。如果把第 14 项当作恢复，就会凭空多出一次已完成的回撤。

{% include editorial_example_code.html %}

使用真实日期或日内时间时，保存完整时间戳并以统一单位计算差值。计算已完成回撤的平均时长时，同时列出尚未结束的回撤和目前已经过去的时长。
