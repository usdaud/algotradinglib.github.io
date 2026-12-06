# Backtesting with Python

A Python [backtest](../b/backtesting.md) applies a trading rule to past prices and records its simulated trades and portfolio value. This example uses twelve synthetic daily candles, one position at a time, and a fee of 0.10% on each fill. It runs with the Python standard library.

## Run the example

Save [the Python script](../../../assets/downloads/backtest-in-python.py) and [the sample CSV](../../../assets/downloads/backtest-example.csv) in the same folder. Run the script from that folder.

```bash
python backtest-in-python.py
```

The CSV contains a date and OHLC prices for each candle in chronological order. The script reads its opening and closing prices. Starting cash is 1,000, and every trade is for one unit.

## Decide at the close and fill at the next open

Once three closes are available, calculate their [simple moving average](../s/simple_moving_average_%28sma%29.md). Set the target to one unit when the latest close is above the average. At or below the average, the target is zero.

```python
closes.append(Decimal(bar["Close"]))
if len(closes) == closes.maxlen:
    average = sum(closes) / len(closes)
    target = int(closes[-1] > average)
```

At the start of each candle, the script fills the previous target at that candle's opening price and deducts the fee. At the end of the candle, it reads the close and updates the target for the following open. Keeping these steps in that order prevents this example from using a close before it is available. See [how to detect look-ahead bias in a backtest]({% link en/articles/detect-look-ahead-bias/index.md %}).

On January 3, the last three closes are 100, 102, and 104. The average is 102, so the closing price of 104 gives a buy signal. The fill is at the January 4 open of 105.

## Check the four fills

| Date | Side | Opening price | Fee |
| --- | --- | ---: | ---: |
| 2025-01-04 | Buy | 105.00 | 0.105 |
| 2025-01-06 | Sell | 100.00 | 0.100 |
| 2025-01-09 | Buy | 106.00 | 0.106 |
| 2025-01-11 | Sell | 102.00 | 0.102 |

The trades lose 9 before fees. Total fees are 0.413, which gives final equity of **990.587** from 1,000. This run finishes flat, so final equity equals the cash balance. When a position remains open, the script includes its value at the last close.

The same candles and timing rules produce these fills in [Backtrader, Backtesting.py, and vectorbt]({% link en/articles/one-strategy-three-python-engines/index.md %}). When a different run produces a different result, start by comparing the date and price of the first fill, then check how commission was applied. [Model fees and slippage on a separate example]({% link en/articles/backtesting-fees-and-slippage/index.md %}).
