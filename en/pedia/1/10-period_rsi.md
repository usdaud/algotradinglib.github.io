# 10-Period RSI

## Introduction

[Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI) is a [momentum](../m/momentum.md) [oscillator](../o/oscillator.md) that measures the speed and change of price movements. RSI oscillates between zero and 100 and traditionally is considered [overbought](../o/overbought.md) when above 70 and [oversold](../o/oversold.md) when below 30. Developed by J. Welles Wilder, RSI is a widely used [momentum](../m/momentum.md) [indicator](../i/indicator.md) that has stood the test of time. One of its popular variations is the 10-period RSI.

## What is 10-Period RSI?

The 10-Period RSI is a variant of the standard RSI with a focus on a 10-period cycle. This makes it more sensitive to price changes than the more traditional 14-period RSI, providing more immediate signals for traders who seek [short-term trading](../s/short-term_trading.md) opportunities. Mathematically, the RSI [value](../v/value.md) is calculated based on average gains and losses over the defined periods, with the 10-period RSI utilizing the last 10 periods to compute these averages.

### Formula for 10-Period RSI

The calculation for the 10-Period RSI involves the following steps:
1. Compute the average price gain U and the average magnitude of the loss D, counting all periods, including zero changes, in both averages.
2. Formulate the [Relative Strength](../r/relative_strength.md) (RS) as the ratio of average 'U' over average 'D'.
3. Substitute RS into the RSI formula.

\[ RS = \frac{\text{Average gain}}{\text{Average loss}} \]

<!-- formula-chart: rsi -->
\[ RSI = 100 - \frac{100}{1 + RS} \]

The initial averages use \(N\) price changes, including unchanged closes. The chart updates subsequent averages with Wilder smoothing. If both averages are zero, the chart shows an RSI of 0.

{% include indicator_chart.html id="rsi" length="10" %}

### Calculation Example

The initial RSI uses 10 price changes \(d_i\) from 11 closing prices. Closing prices in the example are 54, 54, 56, 58, 57, 60, 62, 61, 63, 65, 67. The starting close equals the first close in the period, so the first price change is zero.

<!-- formula-inputs: {"inputs":{"n":10},"series":{"d":[0,2,2,-1,3,2,-1,2,2,2]}} -->
\[ RSI_{0} = 100 \cdot \frac{\sum_{i=1}^{n} \max(d_i, 0)}{\sum_{i=1}^{n} |d_i|} \]

The price changes are \(0, 2, 2, -1, 3, 2, -1, 2, 2, 2\). Gains total 15 and the magnitudes of losses total 2. The mean gain is \(15/10\) and the mean loss is \(2/10\).

Substitution gives \(RSI_{0} = 100 \cdot \frac{15}{15 + 2} \approx 88.24\).

## Applications in Algorithmic Trading

### Advantages

The use of a 10-period RSI in [algorithmic trading](../a/algorithmic_trading.md) incorporates several benefits:
- **Sensitivity**: The 10-period RSI is more responsive and can capture shifts in [momentum](../m/momentum.md) more promptly than longer period RsIs.
- **[Short-term Trading](../s/short-term_trading.md)**: Ideal for [day trading](../d/day_trading.md) and [short-term trading](../s/short-term_trading.md) strategies, it can help traders take advantage of small price swings.
- **[Overbought](../o/overbought.md)/[Oversold](../o/oversold.md) Signals**: It gives clear [overbought](../o/overbought.md)/[oversold](../o/oversold.md) conditions, facilitating mean-reversion strategies.

### Implementing in Algorithms

[Algorithmic trading](../a/algorithmic_trading.md) utilizes various programming languages and tools to automate [trading strategies](../t/trading_strategies.md) based on RSI indicators. Common platforms and languages include:
- **Python**: Libraries such as TA-Lib and pandas provide tools to calculate RSI and backtest strategies.
- **C++ and JAVA**: These [offer](../o/offer.md) low latency solutions ideal for high-frequency trading environments.
- **Trading Platforms**: Platforms like MetaTrader, [StockSharp](../s/stocksharp.md), and [TradeStation](../t/tradestation.md) allow implementing custom RSI algorithms in their scripting environments.

#### Python Implementation Example

```python
[import](../i/import.md) pandas as pd
[import](../i/import.md) numpy as np

def calculate_rsi(data, period=10):
    [delta](../d/delta.md) = data['Close'].diff(1)
    [gain](../g/gain.md) = ([delta](../d/delta.md).where([delta](../d/delta.md) > 0, 0)).rolling(window=period).mean()
    loss = (-[delta](../d/delta.md).where([delta](../d/delta.md) < 0, 0)).rolling(window=period).mean()
    rs = [gain](../g/gain.md) / loss
    rsi = 100 - (100 / (1 + rs))
    [return](../r/return.md) rsi

# Sample DataFrame
data = {'Close': [54, 56, 58, 57, 60, 62, 61, 63, 65, 67]}
df = pd.DataFrame(data)
df['RSI'] = calculate_rsi(df)
print(df)
```

### Utilizing Machine Learning

[Machine learning](../m/machine_learning.md) can enhance RSI-based strategies by:
- **Predictive Modelling**: Using historical RSI values and price actions to predict future price movements.
- **Classification**: Identifying [market](../m/market.md) conditions suitable for trading, e.g., [overbought](../o/overbought.md)/[oversold](../o/oversold.md) status.

[Machine learning](../m/machine_learning.md) frameworks like [TensorFlow](../t/tensorflow.md), [PyTorch](../p/pytorch.md), and Scikit-learn can be used to develop sophisticated models enhancing the decision-making process s of [algorithmic trading](../a/algorithmic_trading.md) systems.

## Case Studies

### High-Frequency Trading Firms

Firms like Virtu Financial and Citadel Securities likely incorporate RSI in their broad suite of [technical indicators](../t/technical_indicators.md) for rapid decision-making:
- Virtu Financial: Virtu Financial
- Citadel Securities: Citadel Securities

### Academic Research

Several academic papers and articles have explored the [optimization](../o/optimization.md) of RSI and the impact of different period settings on trading outcomes.

## Conclusion

The 10-period RSI is a powerful tool for traders seeking to [capitalize](../c/capitalize.md) on short-term price movements. Its higher sensitivity compared to longer-period RSIs makes it particularly suitable for active traders and [algorithmic trading](../a/algorithmic_trading.md) applications. Coupled with modern programming and [machine learning](../m/machine_learning.md) technologies, it offers a [robust](../r/robust.md) framework for developing sophisticated [trading strategies](../t/trading_strategies.md).
