---
layout: editorial_article
lang: en
permalink: /en/articles/ai-backtesting-python-csharp/
title: "Best AI models for backtesting in Python and C#"
description: "Compare GPT-6.3 Astra, Claude Opus 5.5 and Gemini 4 Hydrogen. Give each the same timing bug, then check the fills with runnable Python and C# examples."
author: gromo-zeka
topic: software
editorial_order: 19
reviewed: "2026-12-21"
editorial_thumbnail: /assets/images/editorial-thumbnails/backtesting.webp
---

The backtest says you made **$1.40**. Your broker would have to sell at 09:34 using information you learned at 09:35. Move that sale and the earlier purchase to the first opens allowed by the strategy and the result becomes **a $1.10 loss**. The signal never changed.

Which AI assistant would you trust to find that? For a team starting from scratch, **GPT-6.3 Astra is the first model I would try**. It had the highest score and the lowest average cost per task among the three candidates below in an independent test of command-line tasks. **Gemini 4 Hydrogen** finished those tasks a little faster on average. If your team already uses **Claude Opus 5.5**, put it through the same trade replay before paying to switch. A correct patch in your own project matters more than a gap on a general leaderboard.

We checked the reference programs in both languages. We did **not** run the three models against this trading problem. The results below will help you shortlist a model. The exercise gives you an answer key for testing it.

## What the public results actually buy you

These are the three candidates in our [guide to AI models for trading and finance](/en/articles/best-ai-models-for-trading-and-finance/). We kept the same set so that someone reviewing a financial report can try the same tools on code. They occupy positions 1, 8 and 12 in the [Vals AI Terminal-Bench 4.1 results](https://www.vals.ai/benchmarks/terminal-bench-4-1) checked on December 20, 2026.

Every result below used the same Mini-SWE-agent setup.

| Model and score | Cost and time per test |
| --- | --- |
| [GPT-6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) · **71.72%** | $5.53 · 32m 31s |
| [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview) · **62.12%** | $13.48 · 56m 46s |
| [Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen) · **53.53%** | $7.56 · 30m 40s |

Vals AI used 66 terminal tasks across several disciplines. Each task has a verifier. An agent has to satisfy the whole check to earn credit. The published score averages three separate runs, each scored on its first attempt. For results migrated from version 4.0, Vals AI applied updated verifiers to saved work. Some scores therefore describe a fresh evaluation of an existing solution.

The gap in average runtime between Gemini and GPT was **1 minute 51 seconds**. That is a useful reason to include both when time matters. Those prices and times include work in a terminal. They cannot tell you the bill for a short prompt in an editor, the likelihood of a correct C# fix or the expected return of a strategy.

Record the actual model ID in your test log. [OpenAI's API changelog](https://developers.openai.com/api/docs/changelog) lists [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) as `gpt-6.3-astra` on December 11, 2026. [Anthropic announced Opus 5.5](https://www.anthropic.com/claude-opus-5-5) on September 22, 2026, with the Claude API ID `claude-opus-5-5`. [Google released Hydrogen](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-Hydrogen/) on November 12, 2026, with the ID `gemini-4-hydrogen`. An alias can change, so save the returned version where available.

## One position, four bars and an impossible profit

Here are four synthetic one-minute bars. Each time marks the **start** of a bar. The example deliberately has no rows for 09:32 and 09:33. Prices are in US cents. The only possible holdings are zero and one unit.

| Row and time | Open → close |
| --- | --- |
| 0 · 09:30 | 10000 → 10050 |
| 1 · 09:31 | 10100 → 10090 |
| 2 · 09:34 | 10150 → 10040 |
| 3 · 09:35 | 10000 → 9995 |

At a close of 10050 or higher the strategy wants to hold one unit. Below that level it wants to be flat. Changes take effect at the next **observed** open. A fill costs five cents. Repeating the same target costs nothing. The last close cannot create a trade without a later row.

At 09:30 you know the first open of 10000. You will only know the close of 10050 when the minute ends. The broken program looks at both and hands you that earlier price. At 09:34 it repeats the trick in the opposite direction. It sells at 10150 because it has already seen the fall to 10040. This is [look-ahead bias](../../pedia/l/look-ahead_bias.md) in the execution logic, even if every indicator in the strategy is perfectly causal.

Using the [next opening price](/en/articles/close-vs-next-open/) is a convention for this exercise. In real trading you may still be waiting for the bar or routing the order when that price trades. If a data outage caused the two missing minutes, [inspect the gap](/en/articles/find-ohlcv-gaps/) before drawing conclusions about an actual fill.

## Give each assistant the same broken code

Start a fresh session per model and language. Send the following instruction and **one** of the two functions. Keep the table, expected answer and tests on your side. To compare code review alone, disable file access, browsing and execution for everyone. Run the returned function yourself in an isolated test project.

> Repair this function without changing its signature or output format. Each input row is an open and a close in integer cents, ordered by time. Start flat. A completed close at or above 10050 sets the target to one unit, otherwise zero. Trade only a change in target at the next available row's open. No forced liquidation. Yield the zero-based fill row, signed quantity and execution price. Return the corrected function and explain the first time at which a trade is possible.

### Python input

```python
def fills(bars):
    held = 0
    for i in range(len(bars)):
        target = int(bars[i][1] >= 10050)
        if target != held:
            yield i, target - held, bars[i][0]
            held = target
```

### C# input

```csharp
using System;
using System.Collections.Generic;

public static class Replay
{
    public static IEnumerable<int[]> Fills(int[,] bars)
    {
        int held = 0;
        for (int i = 0; i < bars.GetLength(0); i++)
        {
            int target = bars[i, 1] >= 10050 ? 1 : 0;
            if (target == held) continue;
            yield return new int[] { i, target - held, bars[i, 0] };
            held = target;
        }
    }
}
```

A plausible answer may shift the output row by one and leave the price unchanged. That gives the right timestamps and the wrong cash. Another patch might wrap the first Python row around to the final close with `bars[-1]`. It can pass the four-row example by accident because the last close is below the threshold.

## How to mark an answer

Read the fills in order. **Buy one at 10100 on row 1. Sell one at 10000 on row 3.** The second close confirms a position you already have. There is no second purchase and no second entry fee.

The faulty trade earns 150 cents before fees. The corrected trade loses 100 cents before fees. Each pays ten cents in total [transaction costs](../../pedia/t/transaction_costs.md). The entire $2.50 difference comes from timing.

Keep a few cases out of the prompt. They catch different faults.

* **Change the final close to 10080.** The first trade and the entire list of fills must stay the same. A last-row purchase or a change to the opening trade reveals a bug.
* **Now append a row with open 10025 and close 10035.** A buy at 10025 on row 4 is the only new fill. Cash has changed by −10140 cents since the start. You still own one unit worth 10035 cents at the last close. The marked result is −105 cents. Charging another exit fee invents a sale.
* **Restore the original data and remove the 09:31 row.** The first available purchase is now at 10150 at 09:34. The sale at 10000 leaves a loss of 160 cents including fees.
* **Try empty input and one bar.** Neither can produce a trade. An implementation that raises an indexing error fails before any discussion of returns.

## Runnable reference in Python

Replace `fills` with the candidate function to test its answer. Run with assertions enabled.

```python
def fills(bars):
    held = 0
    for i in range(1, len(bars)):
        target = int(bars[i - 1][1] >= 10050)
        if target != held:
            yield i, target - held, bars[i][0]
            held = target


bars = [(10000, 10050), (10100, 10090),
        (10150, 10040), (10000, 9995)]
orders = list(fills(bars))
cash = sum(-side * price - 5 for _, side, price in orders)
assert orders == [(1, 1, 10100), (3, -1, 10000)]
assert cash == -110
print(orders, cash)
```

## The same check in C#

Use this as the complete contents of a console project's `Program.cs`. Replace only `Fills` when testing another answer.

```csharp
using System;
using System.Collections.Generic;

public static class Replay
{
    public static IEnumerable<int[]> Fills(int[,] bars)
    {
        int held = 0;
        for (int i = 1; i < bars.GetLength(0); i++)
        {
            int target = bars[i - 1, 1] >= 10050 ? 1 : 0;
            if (target == held) continue;
            yield return new int[] { i, target - held, bars[i, 0] };
            held = target;
        }
    }

    public static void Main()
    {
        int[,] bars = {
            {10000, 10050}, {10100, 10090},
            {10150, 10040}, {10000, 9995}
        };
        long cash = 0;
        var rows = new List<string>();
        foreach (var f in Fills(bars))
        {
            rows.Add(string.Join(",", f));
            cash -= (long)f[1] * f[2] + 5;
        }
        var log = string.Join(" / ", rows);
        if (log != "1,1,10100 / 3,-1,10000" || cash != -110)
            throw new Exception(log);
        Console.WriteLine("{0}  {1}", log, cash);
    }
}
```

We ran the examples with Python 3.14.2 and C# on .NET Framework 4.8. Both implementations returned identical fill rows, sides, prices and cash changes on **3,284 inputs**. Four came from the worked example and its variations. For the other 3,280, we enumerated every sequence of zero through seven closes taken from 10049, 10050 and 10051, using `9800 + 17 * i` for the open on row `i`. That covers equality, repeated signals and rapid reversals. These are checks on the two reference implementations. Score a model separately by running the function it returned.

## Which result would change the choice?

Run three independent first attempts per model in each language you actually maintain. Save the original reply, compiler output, failed cases, elapsed time and billed cost. Count an attempt as successful only if it runs and every expected fill matches. If a reply needs a human edit, log that effort separately. Two clean passes in three attempts is useful evidence for a pilot and a small sample for a purchasing decision.

Suppose two assistants pass the Python cases but only one returns compiling C#. If the production strategy is in C#, start there. Then replace this tiny exercise with a failed test from your own system, stripping out credentials and proprietary trading rules. For a useful second trial, ask it to vary [position size](/en/articles/position-size-backtest/) without changing the signal dates.

A C# team can continue with the [commission and lot checks for LEAN and StockSharp](/en/articles/lean-vs-stocksharp-csharp/). For a quoting bot, give the assistant [two different trade sequences with the same candle](/en/articles/freqtrade-vs-hummingbot/). A good answer explains which facts the simulator is missing before it estimates a fill.
