---
layout: editorial_article
lang: zh
permalink: /zh/articles/detect-look-ahead-bias/
title: "如何发现回测中的前视偏差"
description: "用截断历史检查决策，并核对 K 线和外部数据的实际可用时间。"
author: gromo-zeka
topic: backtesting
editorial_order: 6
reviewed: "2026-12-03"
---
历史决策若读到后来才知道的信息，就会产生前视偏差。常见来源包括尚未收盘 K 线的最高价、居中窗口、前移的未来数据，以及按财务报告期末而非发布日期关联数据。

## 用截断数据重复决策

选定决策时点，用完整输入得到该时点信号。再按各数据的可用时间截断，运行同一逻辑并比较信号。在普通 K 线、交易时段边界和数据发布日重复。

```text
for decision_time in checkpoints:
    available = data[data.available_at <= decision_time]
    assert signal_at(full_run, decision_time) == signal_at(run(available), decision_time)
```

例如标记为 12:00 的半小时线到 12:30 才收盘。12:10 的决策只能读取当时已有数据。报告可以归属三月而于五月公布，历史关联使用公布时点。

## 分离训练标签与信号

未来收益可作为训练目标。把它与实时特征分开，并排除目标所需数据跨越训练边界的样本。每轮只在训练数据拟合预处理，再冻结后向前应用。检查失败时先定位最早变化的输入，再核对其事件时间与可用时间。

[LEAN 的 K 线周期](https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/time-modeling/periods) · [按时间切分的 walk-forward](/zh/articles/walk-forward-testing/)
