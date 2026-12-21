# NautilusTrader

NautilusTrader is an event-driven [algorithmic trading](../a/algorithmic_trading.md) platform for historical simulation and live trading. A strategy can use common components in both environments. In a backtest a simulated venue processes orders against the historical data you supply.

## How a NautilusTrader backtest works

Use `BacktestEngine` when you need direct control over the instruments, venue, data and strategy in a single experiment. Use `BacktestNode` to run configurations backed by data catalogs, particularly when repeating a test over several instruments or periods. Both approaches require a choice about which market events can affect order execution.

Consider a buy order at 98. A minute bar comes in with a low of 97. **Was the order already working when the price fell?** That question matters even when the data includes the low and the exact time of the bar.

For an eligible external time bar on an `L1_MBP` venue with `bar_execution=True`, the engine generates four synthetic price updates. It checks orders after each update, then delivers the completed bar to the strategy. A resting order can participate during that sequence. An order submitted from `on_bar` after seeing the low arrives too late to use that earlier low. The timing of subsequent execution depends on the venue and the order.

## When does a bar become available?

A timestamp printed by the vendor may identify the start of the interval. The backtest also needs to know when the completed observation can enter the simulation. The [bar execution documentation](https://nautilustrader.io/docs/latest/concepts/backtesting/bar-execution/) distinguishes `ts_event` from `ts_init`.

For the minute starting at 09:30:00 UTC, the bar closes at 09:31:00 UTC. With an open-labelled feed, `ts_event` is 09:30:00. Set `ts_init` to the close by adding `60_000_000_000` nanoseconds. If the feed already labels this bar at 09:31:00, use that closing timestamp for both fields. Adding another minute would delay the bar until 09:32:00.

Check one raw record before converting a full file. Compare the source label, interval, timezone and the time of the first callback that reads the close. A strategy that sees the full minute at 09:30:00 can use a price it could only have known later. This form of [look-ahead bias](../l/look-ahead_bias.md) originates in the data import.

## When a stop and target both lie inside a candle

Suppose a long position has two resting exits. Its protective stop is at 98 and the profit target is at 107. The next bar opens at 100, makes a high of 108 and a low of 97, then closes at 102.

* With `bar_adaptive_high_low_ordering=False`, the default path visits **100 → 108 → 97 → 102**. The first extreme takes the simulated price above the target.
* With `bar_adaptive_high_low_ordering=True`, the low is three points from the open and the high is eight points away. The engine visits the nearer extreme first, giving **100 → 97 → 108 → 102**. Now the price moves below the stop first.

These paths establish the order of the synthetic updates. To work out the actual exit, inspect the trigger source, order type, available volume and how the other exit is cancelled. A move below 98 does not guarantee a sale at exactly 98. The OHLC record is compatible with both paths.

Repeat the run with only that setting changed. Compare the earliest differing order event, then the position and cash. If the strategy's performance depends on this choice, obtain finer [tick data](../t/tick_data.md) before relying on the result. A separate [four-case replay of two limit orders](/en/articles/freqtrade-vs-hummingbot/) illustrates the same ambiguity without installing a trading engine.

## Why bars can reach the strategy while orders stay open

The venue's `book_type` controls which data updates the matching book. A subscription can deliver data to a strategy even when the venue ignores it for matching. The [data and venues reference](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/) describes the combinations.

* **Top of book (`L1_MBP`).** Supply best bid and ask quotes or eligible external time bars with bar execution enabled. A bar aggregated inside the engine can drive strategy logic without creating a second set of synthetic fills.
* **Depth by price (`L2_MBP`).** Supply [order book](../o/order_book.md) updates with volume aggregated at each price. Top-of-book quotes alone cannot populate the levels.
* **Depth by order (`L3_MBO`).** Check that the source identifies individual orders at each price and that their updates arrive in sequence.

Trade ticks can trigger matching. They do not reconstruct all the missing orders in a depth feed. Even a recorded order book cannot reveal how other participants would have reacted to your hypothetical trade.

## Reading the result

An equity curve and a drawdown chart summarize the run. They cannot explain why a particular order filled. Keep the engine version, instrument, time range, source data, venue settings, fees and latency assumptions with the order and fill logs. In two runs, align the records by event time and order identity before comparing total returns.

The [NautilusTrader backtesting overview](https://nautilustrader.io/docs/latest/concepts/backtesting/) describes the two APIs. For a comparison with Backtesting.py, Backtrader and vectorbt, see [Python backtesting libraries](/en/articles/best-python-backtesting-libraries-2026/).
