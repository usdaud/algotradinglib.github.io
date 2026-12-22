# Market Making Algorithms

Market making algorithms manage bid and ask prices, order sizes and outstanding inventory as trades and market data arrive.

A [market maker](../m/market_maker.md) can have a bid and an ask in the book and still trade only on one side. Each execution changes what the strategy owns and how much it can safely quote next. A two-sided price on the screen gives no guarantee that both orders will fill or that quotes will remain available.

## How much can the bot bid while a cancellation is pending?

Suppose a spot strategy can own at most ten units and cannot sell short. It holds six units in total. A resting bid can still buy three, and a resting ask can still sell four. Assume there is enough cash and that fees are paid in the quote currency.

The strategy wants to move its three-unit bid to a new price. It sends a cancellation. Before a reply arrives, how large can the new bid be?

**Only one additional unit fits.** If the old bid fills and the ask does nothing, the bot will own nine. Sending another bid for three immediately could leave it with twelve. Counting the four units on offer as if they were already sold would hide that risk.

There is a separate constraint on the sell side. The six units include the four already committed to the ask. Only two more can be offered without borrowing. A venue's available balance may already exclude reserved units. Check whether a field means total or free inventory before subtracting those four.

### Three possible replies

* **Cancellation confirmed with no fill.** The bot still owns six and has no bid left. It can bid for up to four units. A replacement for three fits.
* **One unit bought before cancellation.** The bot now owns seven. Until the remaining two units are cancelled, it has room for only one more unit. Once their cancellation is confirmed, it can bid for three.
* **All three bought before cancellation.** The bot owns nine. The old order has no quantity left and there is room for a bid of one. Repeating the original size would exceed the limit.

The [FIX order-state examples](https://www.fixtrading.org/wp-content/uploads/download-manager-files/FIX-Latest-as-of-EP284-Order-State-Changes.pdf) show executions arriving while a cancellation is pending. An acknowledgement of the request and a final cancellation are different events. Check the actual messages for your venue, especially after reconnecting.

## What changes a quote?

A simple pricing rule starts at a reference price, often halfway between the best bid and ask. It places a buy below that reference and a sell above it. The [bid-ask spread](../b/bid-ask_spread.md) must cover trading costs and compensate for the risk of carrying a position.

An inventory-aware strategy can make another purchase less attractive when it is already long. It might lower the bid, reduce its size or make the ask more competitive. The direction and size of an adjustment depend on the objective. A strategy targeting a fixed number of units and one targeting a percentage of portfolio value can react differently to the same price move.

The [Avellaneda and Stoikov paper on limit orders](https://math.nyu.edu/inmemoriam/avellaneda/HighFrequencyTrading.pdf) models how inventory risk affects a dealer's choice of prices. A practical discussion of [inventory management in Hummingbot](https://hummingbot.org/blog/what-is-inventory-risk/) illustrates why a bot can drift away from its intended asset mix. In an implementation, check permitted tick and quantity increments after every change, then recalculate exposure using the prices and sizes the venue will actually receive.

## Spread earned or position acquired?

Consider one unit bought for $99.90. If it later sells at $100.10, the gross capture is $0.20. With a fee of $0.04 per execution the paired result is $0.12.

If the ask stays open and the reference price falls to $99.70, the inventory has lost $0.20 in value. Including the first fee, the marked result is **−$0.24**. The second fee has not been incurred. A mark is a valuation of what is still held. An immediate sale could produce a different price.

This is why a high fill rate can be ambiguous. A bid may trade just before the market moves lower. To investigate [adverse selection](../a/adverse_selection.md), compare the execution price with a later reference price over a fixed horizon. Keep buys and sells separate or reverse the sign for sells. Compare many observations. One unfavorable move alone does not establish a pattern.

## What to replay before changing the algorithm

Record the decision time, reference price, intended size, venue order ID, quantity filled and quantity remaining. Keep the execution IDs needed to distinguish a new fill from a repeat message. Reconstruct the inventory after each event. Replaying a duplicate execution should leave it unchanged.

Then interrupt the [order book](../o/order_book.md) feed while a cancel request is in flight. Check what happens if a fill reaches the account stream before the market feed recovers. The strategy needs an explicit rule for when it has enough information to quote again.

For a reproducible ledger, [follow an order that fills in pieces](/en/articles/partial-fills/). For a comparison of the tools used to test a two-sided quote, see [crypto bot frameworks](/en/articles/best-crypto-bot-frameworks-2026/).
