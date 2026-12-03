---
layout: editorial_article
lang: zh
permalink: /zh/articles/bollinger-band-settings/
title: "可调周期与宽度的布林带"
description: "在 BTC/USD 图上分别改变移动平均窗口和标准差倍数。"
author: gromo-zeka
topic: indicators
editorial_order: 6
reviewed: "2026-12-03"
worked_example: {"title": "2026 年 11 月 29 日的布林带参数比较", "columns": ["周期 × 倍数", "中轨，USD", "下轨，USD", "上轨，USD", "%B（0–1 标度）", "宽度，%"], "equation": "\\begin{gathered}m= \\overline{p},\\quad \\sigma=\\sqrt{\\frac{1}{n}\\sum_{i=1}^{n}(p_i-m)^2}\\\\U=m+k\\sigma,\\quad L=m-k\\sigma\\\\\\mathrm{Width}\\%=100\\frac{U-L}{m}\\end{gathered}", "expression": "Upper/lower = mean ± k × population deviation. Width% = 100 × (upper − lower) / mean.", "chart": [5], "chart_title": "各组参数的相对带宽", "chart_type": "bar", "dataset": true}
---
中轨为简单移动平均，上下轨分别在中轨之上与之下 `k` 个标准差。若中轨为 100、窗口标准差为 4，倍数 2 得到 108 和 92。保持同样的输入，倍数 1.5 得到 106 和 94。[John Bollinger 的使用规则](https://www.bollingerbands.com/bollinger-band-rules)

{% include indicator_chart.html id="bollinger" %}

## 区分宽度与回看周期的作用

从周期 20、倍数 2 开始，找一个平静区间和一个波动区间。仅把倍数改为 1，在相同 K 线上观察。中轨保持不变，上下轨距中心缩短一半。恢复倍数 2，再增加周期，此时均值与参与标准差计算的价格样本都会变化。

对照其他实现时，要看方差分母使用 `n` 还是 `n−1`。窗口较短时区别更明显。选择两条序列都已预热的日期。若把穿越轨道作为交易信号，要约定何时确认以及后续订单允许成交的价格。

参见[本根收盘与下一根开盘的成交区别](/zh/articles/close-vs-next-open/)。

## 计算带宽和收盘价的相对位置

使用 Kraken BTC/USD 日线样本的最后一个收盘价，计算以 `n` 为分母的总体标准差。先在 20 期内比较 1、2 和 2.5 倍，再把周期改为 40，倍数保持 2。前三行的均值和标准差相同，最后一行两者都可能变化。

%B 是从下轨到收盘价的相对距离，按 `(收盘价 − 下轨) / (上轨 − 下轨)` 计算。价格收在上轨之上时，读数可以超过 1。

{% include editorial_example.html %}

最新收盘价为 59,953.90 USD。20 × 1 时它位于从下轨往上 10.4% 的位置，20 × 2 时为 30.2%。价格与中轨相同，带宽变化让相对位置改变。40 × 2 时宽度升至 47.050%，而 %B 降至 16.7%，因为中轨也移动了。

### 核对同一窗口下的带宽

窗口相同，倍数翻倍会使带宽翻倍。脚本在显示舍入之前检查这个关系。若两个软件的设置相同而宽度不同，可以检查窗口端点和方差分母。对 20 个收盘价，方差分母若从 20 换成 19，标准差会扩大 √(20/19) 倍，约为 2.6%。

{% include editorial_example_code.html %}

如果上下轨重合，脚本将 %B 留空。导出数据或设计交易规则时，可以区分窗口完全平坦与价格正好收在下轨这两种情况。
