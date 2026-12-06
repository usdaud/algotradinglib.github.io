# Williams %R

**Williams %R** shows where the close sits in its recent trading range. It runs from −100 at the window's low to 0 at its high.
{: .term-definition}

## Try it on BTC/USD {#try-williams-r}

Compare periods of 7, 14 and 28 on the same candle.

{% include indicator_chart.html id="WilliamsR" length="14" %}

Changing the period can move the high and low of the window while the candle's close stays fixed.

## Calculation of Williams %R

Larry Williams's formula uses the highest high and lowest low of the last `n` bars, including the current bar, and the latest close.

<!-- formula-chart: WilliamsR -->

\[ \%R_t=-100\,\frac{H_{n,t}-C_t}{H_{n,t}-L_{n,t}} \]

Here `H` is the highest high, `L` is the lowest low, and `C` is the close. If the high and low coincide, the denominator is zero.

For a 14-bar high of 150, a low of 130 and a close of 145, Williams %R is −25. The close sits three-quarters of the way up the window's range.

<!-- formula-inputs: {"inputs":{"H":150,"C":145,"L":130}} -->

\[ \%R=-100\,\frac{H-C}{H-L} \]

## Interpretation in Algo Trading

Values between −20 and 0 mark closes in the upper fifth of the window. Values between −100 and −80 mark closes in the lower fifth. In a sustained trend, closes can cluster near one end for several bars. A backtest should define the exact event it uses, such as crossing a threshold on a completed candle. [Williams %R reference from Fidelity](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/williams-r)

## Keep reading

- [Williams indicators](../w/williams_indicators.md) for the Alligator, fractals and other indicators by Larry Williams.
- [Wilder vs. Cutler RSI](../../articles/wilder-vs-cutler-rsi/) to see two ways to calculate a momentum oscillator on the same data.
- [Technical analysis software](../../articles/best-technical-analysis-software-2026/) for charts, alerts and tools to compare indicators.
