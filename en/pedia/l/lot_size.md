# Lot Size

A **lot** is a trading unit. Lot size tells you how many shares, currency units or other units of an asset one lot represents. If an order ticket counts lots and the instrument specifies 20 shares per lot, entering `3` means 60 shares. On a ticket that counts shares, the same entry means three shares.

On a spot exchange the term can also refer to the rules for allowed quantities. To find the smallest order you can place, check the minimum quantity, the quantity increment and the minimum order value together. The [tick size](../t/tick_size.md) controls price.

## Why the smallest quantity can still be rejected

Suppose a [limit order](../l/limit_order.md) must be for at least 0.005 units, in steps of 0.001. The price must be a multiple of €0.05 and the order must be worth at least €10 before fees. These are illustrative rules for one market.

| Quantity | Limit price | What happens |
| ---: | ---: | --- |
| 0.005 | €1,980.00 | The quantity is valid, but the order is worth only €9.90. |
| 0.0055 | €1,980.00 | €10.89 clears the value threshold. The quantity is between steps. |
| 0.006 | €1,980.03 | The quantity is valid. The price is between ticks. |
| 0.006 | €1,980.00 | €11.88 passes all four checks. |

For a strategy capped at €10, **none of these orders fits**. Rounding up to satisfy the exchange would exceed the budget. At a price of €2,000, the original 0.005 units would be worth exactly €10 before fees. The quantity rules stayed the same while the smallest valid order changed.

In the [Binance Spot filters](https://developers.binance.com/en/docs/products/spot/filters), `LOT_SIZE` sets `minQty`, `maxQty` and `stepSize`. Quantity must be within those bounds and an exact multiple of the step. Check `PRICE_FILTER` for the price tick and `MIN_NOTIONAL` or `NOTIONAL` for value limits. For market orders, also inspect `MARKET_LOT_SIZE` and the rules for the reference price. Use decimal arithmetic when testing multiples. A binary floating-point remainder can reject a valid quantity.

For a real example, compare the [BTC/EUR order limits and Bitcoin withdrawal minimum](/en/articles/buy-bitcoin-euros-france/). Buying the smallest permitted amount can leave too little to send to a wallet.

## What one futures contract represents

For a [futures contract](../f/futures_contract.md), read the contract multiplier and the minimum price movement separately. The [CME E-mini S&P 500 specification](https://www.cmegroup.com/markets/equities/sp/e-mini-sandp500/specs) assigns **$50 per index point** to one contract. An outright trade moves in ticks of **0.25 points**. One tick therefore changes the value of one contract by **$12.50**.

If you hold three long contracts and the futures price falls from 6,000.00 to 5,999.75, the loss is **$37.50** before costs. The initial [notional value](../n/notional_value.md) was $900,000 across all three contracts. Tick value measures the effect of one price step. Notional value measures the exposure at that price. Neither figure tells you how much margin the broker requires.
