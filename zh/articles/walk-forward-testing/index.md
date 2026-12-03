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
worked_example: {"title": "三个滚动折中的可用两步标签", "columns": ["折", "训练 K 线", "训练标签数", "验证 K 线", "验证标签数", "测试 K 线", "测试标签数"], "equation": "\\begin{gathered}y_i=\\frac{P_{i+h}}{P_i}-1\\\\ a\\leq i,\\quad i+h<b\\qquad\\text{for }[a,b)\\end{gathered}", "expression": "For a half-open block [a, b), retain i if a ≤ i and i + horizon < b."}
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

## 在训练前先数清可用标签

构造 26 根从 0 开始编号的 K 线。每折用 10 根训练、4 根验证、4 根测试，下一折整体右移四根。标签取从当前到两根之后的收益。第一折的训练 K 线 7 的标签在 9 结束，可以使用。K 线 8 的标签在 10 结束，已进入验证块。脚本仅保留起点和终点都落在各自区块内的标签。

{% include editorial_example.html %}

### 将预测日期与可评估日期分开

冻结的模型仍能在每个测试块的四个日期给出预测。若要求结果在该测试块内发生，只有前两项有可评分的两步收益。后两项可以保留在信号记录中，并从这项指标去除。脚本还检查三折测试块的预测日期互不重叠。

{% include editorial_example_code.html %}

扩展或滚动窗口可以在历史观测成熟后重新使用它们。对一折选择参数时，等到验证指标所用的所有标签都成熟以后，再使用该指标。
