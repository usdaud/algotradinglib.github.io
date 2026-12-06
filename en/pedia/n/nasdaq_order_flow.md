# NASDAQ Order Flow

Nasdaq order flow is the stream of order submissions, executions and cancellations on the exchange. The [order book](../o/order_book.md) shows displayed buy and sell interest at each price. [Time and sales](../t/time_and_sales.md) shows completed trades. Reading the two together helps explain why the size at the best bid or offer changed.

## Reading the book and tape together

Suppose the best bid is 300 shares at 100.00 USD and the best offer is 500 shares at 100.02 USD. The next two events in this synthetic example affect the same displayed sell order.

| Event | Shares offered at 100.02 USD | Time and sales |
| --- | ---: | --- |
| Starting quote | 500 | — |
| 120 shares execute | 380 | 120 shares at 100.02 USD |
| 80 shares are canceled | 300 | — |

The offer shrank by 200 shares, of which 120 traded and 80 were canceled. Nasdaq TotalView-ITCH carries distinct execution and cancel messages for displayed orders. In a replay, apply the messages in feed order and use the order reference to update the correct resting order. When reading consolidated prints alongside Nasdaq depth, check the venue on the print before matching it to a Nasdaq book change. [Nasdaq TotalView-ITCH specification](https://www.nasdaqtrader.com/content/technicalsupport/specifications/dataproducts/NQTVITCHSpecification_5.0.pdf)

For examples of depth, trade replay and footprint charts in trading platforms, see the [order-flow software guide](../../articles/best-order-flow-software-2026/).

### 1. NASDAQ Market Structure

[NASDAQ](../n/nasdaq.md) operates as a fully electronic [exchange](../e/exchange.md) employing sophisticated systems for matching buy and sell orders. Key components of [NASDAQ](../n/nasdaq.md)'s [market](../m/market.md) structure include:

- **Matching Engine**: The core system that electronically pairs buy and sell orders based on price and time priority. [NASDAQ](../n/nasdaq.md)’s matching engine is renowned for its high-speed performance, processing tens of thousands of transactions per second.
- **Displayed order book**. Nasdaq TotalView reports displayed orders at each price in the Nasdaq book. TotalView-ITCH also carries trade messages for executions against non-displayed orders. [Nasdaq TotalView overview](https://www.nasdaqtrader.com/Trader.aspx?id=TotalView)
- **[Market](../m/market.md) Participants**: Includes retail investors, institutional investors, [market](../m/market.md) makers, and high-frequency traders. Each plays different roles in providing [liquidity](../l/liquidity.md) and stability to the [market](../m/market.md).

### 2. Types of Orders

In [NASDAQ](../n/nasdaq.md) trading, various [order types](../o/order_types_in_trading.md) are used to manage [trade](../t/trade.md) [execution](../e/execution.md). Some of the common [order types](../o/order_types_in_trading.md) include:

- **[Market](../m/market.md) Orders**. Orders that seek execution against available liquidity. An order can fill at several prices if its size exceeds the available quantity at the best quote.
- **Limit Orders**: Orders to buy or sell at a specified price or better. These orders are only executed at the set price or a more favorable one.
- **Stop Orders**: Orders that become [market](../m/market.md) orders once a specified price (the stop price) is reached.
- **Iceberg Orders**: Limit orders where only a portion of the [order](../o/order.md) is displayed to the [market](../m/market.md), with the rest hidden.
- **Pegged Orders**: Orders that automatically adjust in response to changes in the national best [bid](../b/bid.md) and [offer](../o/offer.md) (NBBO).

### 3. Order Flow and Execution Quality

[Execution](../e/execution.md) quality is critical and is influenced by several factors:

- **Price Improvement**: Occurs when an [order](../o/order.md) is executed at a better price than the best available price at the time the [order](../o/order.md) was placed.
- **Fill Rates**: The percentage of an [order](../o/order.md) that is fulfilled. Higher fill rates are preferable.
- **Latency**: The time between [order](../o/order.md) placement and [execution](../e/execution.md). Lower latency is crucial, especially for high-frequency traders.

### 4. High-Frequency Trading (HFT) and NASDAQ

High-frequency trading (HFT) involves the use of sophisticated algorithms to execute a large number of orders in fractions of a second. HFT firms are significant contributors to [NASDAQ](../n/nasdaq.md)’s [order](../o/order.md) flow and impact overall [market](../m/market.md) [liquidity](../l/liquidity.md) and [price discovery](../p/price_discovery.md).

### 5. Market Making on NASDAQ

[Market](../m/market.md) makers are firms or individuals who provide [liquidity](../l/liquidity.md) by standing ready to buy and sell securities at publicly quoted prices. These entities facilitate trading and help stabilize markets, especially during periods of high [volatility](../v/volatility.md).

### 6. Regulation and Compliance

[Order](../o/order.md) flow on [NASDAQ](../n/nasdaq.md) is tightly regulated to ensure fairness and [transparency](../t/transparency.md). Key regulatory aspects include:

- **Reg NMS**: A set of rules from the SEC governing trading and [execution](../e/execution.md) standards in the U.S. [equity](../e/equity.md) markets.
- **[FINRA](../f/finra.md) Surveillance**: Conducted by the Financial [Industry](../i/industry.md) Regulatory Authority to detect and prevent manipulative practices in [order](../o/order.md) flow.
- **Best [Execution](../e/execution.md) [Obligations](../o/obligation.md)**: Brokers must execute orders to obtain the most favorable terms for their clients.

### 7. Order Routing

[Order routing](../o/order_routing.md) involves directing orders to various venues for [execution](../e/execution.md). [NASDAQ](../n/nasdaq.md)’s Smart [Order](../o/order.md) Router (SOR) uses algorithms to find the best [execution](../e/execution.md) opportunities across [multiple](../m/multiple.md) exchanges and [dark pools](../d/dark_pools.md). [Order routing](../o/order_routing.md) strategies can significantly impact [execution](../e/execution.md) quality and cost.

### 8. Technological Innovations

Technological advancements are continually shaping [NASDAQ](../n/nasdaq.md) [order](../o/order.md) flow. Some notable innovations include:

- **[Artificial Intelligence](../a/artificial_intelligence_in_trading.md)**: AI algorithms analyze vast amounts of data to predict price movements and optimize [order](../o/order.md) [execution](../e/execution.md).
- **[Blockchain](../b/blockchain_in_trading.md)**: Potential for enhanced [transparency](../t/transparency.md) and [security](../s/security.md) in [order](../o/order.md) flow processes.
- **Latency Reduction**: Continuous efforts to minimize latency, such as through co-location services where trading firms place their servers close to [NASDAQ](../n/nasdaq.md)’s data centers.

### 9. Implications for Traders

Understanding [NASDAQ](../n/nasdaq.md) [order](../o/order.md) flow is invaluable for traders. Key takeaways include:

- **Strategic [Order](../o/order.md) Placement**: Knowledge of [order types](../o/order_types_in_trading.md) and [execution](../e/execution.md) mechanisms can help traders place orders more effectively.
- **[Algorithmic Trading](../a/algorithmic_trading.md)**: Familiarity with the workings of [NASDAQ](../n/nasdaq.md) can aid in the development of profitable [trading algorithms](../t/trading_algorithms.md).
- **Regulatory Awareness**: Staying informed about regulatory changes can help traders comply with legal requirements and avoid penalties.

### 10. Conclusion

[Order](../o/order.md) flow on [NASDAQ](../n/nasdaq.md) is a complex and dynamic process integral to the functioning of the [financial markets](../f/financial_market.md). Advanced technology, diverse participant strategies, and strict regulatory oversight all contribute to maintaining an efficient, transparent, and [liquid](../l/liquid.md) [trading environment](../t/trading_environment.md). For more information on [NASDAQ](../n/nasdaq.md) and its operations, visit the official [NASDAQ](../n/nasdaq.md) online platform: NASDAQ.
