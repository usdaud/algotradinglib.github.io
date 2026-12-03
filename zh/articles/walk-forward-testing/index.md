---
layout: editorial_article
lang: zh
permalink: /zh/articles/walk-forward-testing/
title: "用滚动窗口做 walk-forward 测试"
description: "按时间顺序划分训练、验证和测试，并检查区间边界泄漏。"
author: gromo-zeka
topic: backtesting
editorial_order: 4
reviewed: "2026-12-03"
---
每一轮先用当时已有的数据训练，再在后面的验证期选择参数，冻结设置后进入下一测试窗口。查看结果前应预先约定窗口长度和选择指标。

| 轮次 | 训练 | 验证 | 测试 |
| --- | --- | --- | --- |
| 1 | 2024 年 1–6 月 | 2024 年 7–9 月 | 2024 年 10–12 月 |
| 2 | 2024 年 4–9 月 | 2024 年 10–12 月 | 2025 年 1–3 月 |

第二轮决策时，上轮测试期已成为历史，预定流程可以使用它。若看完合并结果后修改整个流程，应另留未使用时段做最终验收。合并时只拼接日期互不重叠的测试结果。

## 检查各分割边界

若标签使用未来五根 K 线，训练的最后一个标签所需数据也应落在训练区间内，验证同理。缩放与缺失填充的拟合仅用训练数据。测试前已可见的价格可以用于固定指标的预热。

明确仓位如何跨窗口处理。连续模拟承接仓位及费用，独立重置则应按独立样本解释。保存各轮参数、笔数、费用与回撤，便于定位贡献最大的市场阶段。[TimeSeriesSplit 与 gap 参数](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html) · [检测前视偏差](/zh/articles/detect-look-ahead-bias/)。
