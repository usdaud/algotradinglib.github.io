# Binomial Option Pricing Model

The [Binomial Option Pricing](../b/binomial_option_pricing.md) Model is a powerful and versatile tool used for pricing [options](../o/options.md), especially American [options](../o/options.md) which can be exercised at any point up to the [expiration date](../e/expiration_date.md). Developed in 1979 by John Cox, Stephen Ross, and Mark Rubinstein, this model provides a systematic method of determining the [fair value](../f/fair_value.md) of an option by modeling the different paths that an [underlying asset](../u/underlying_asset.md)’s price can take over time.

## Fundamental Concepts

### Options

[Options](../o/options.md) are financial [derivatives](../d/derivatives.md) that give the holder the right, but not the obligation, to buy or sell an [asset](../a/asset.md) at a predetermined price before or at a certain date. The two main types of [options](../o/options.md) are:

- **Call [Options](../o/options.md):** Provide the right to buy the [underlying asset](../u/underlying_asset.md).
- **[Put Options](../p/put_options.md):** Provide the right to sell the [underlying asset](../u/underlying_asset.md).

### American vs. European Options

- **American [Options](../o/options.md):** Can be exercised at any time before the [expiration date](../e/expiration_date.md).
- **[European Options](../e/european_options.md):** Can only be exercised at the [expiration date](../e/expiration_date.md).

### Binomial Tree

The [Binomial Option Pricing](../b/binomial_option_pricing.md) Model uses a discrete-time model of the varying price of the [underlying asset](../u/underlying_asset.md). It creates a binomial tree representing different possible price paths for the [asset](../a/asset.md) over the life of the option. Each node in the tree represents a possible price of the [underlying asset](../u/underlying_asset.md) at a certain point in time, and these nodes are connected by branches representing possible upward or downward movements in the price.

## Steps in the Binomial Option Pricing Model

The model is implemented through a step-by-step process:

### 1. Setting Up the Parameters

- **Initial [Asset](../a/asset.md) Price (S₀):** Current price of the [underlying asset](../u/underlying_asset.md).
- **[Strike Price](../s/strike_price.md) (K):** The price at which the option can be exercised.
- **Time to Expiration (T):** [Duration](../d/duration.md) in years until the option expires.
- **Number of Time Steps (N):** How many steps (intervals) the time to expiration is divided into.
- **[Volatility](../v/volatility.md) (σ):** [Standard deviation](../s/standard_deviation.md) of the [underlying asset](../u/underlying_asset.md)’s returns.
- **[Risk](../r/risk.md)-Free Rate (r):** Continuous compounded [risk](../r/risk.md)-free [interest rate](../i/interest_rate.md).

### 2. Calculating Step Size

\( \[Delta](../d/delta.md) t \) is the duration of each step in years.

<!-- formula-chart: binomial-options -->
\[ \[Delta](../d/delta.md) t = \frac{T}{N} \]

### 3. Calculating Up and Down Factors

The up [factor](../f/factor.md) (u) and down [factor](../f/factor.md) (d) represent the size of an upward and downward price movement within a single time step. They are calculated using the [asset](../a/asset.md) [volatility](../v/volatility.md) (\( \sigma \)) and time step (\( \[Delta](../d/delta.md) t \)):

<!-- formula-chart: binomial-options -->
\[ u = e^{\sigma \cdot \sqrt{\[Delta](../d/delta.md) t}} \]
<!-- formula-chart: binomial-options -->
\[ d = e^{-\sigma \cdot \sqrt{\[Delta](../d/delta.md) t}} \]

### 4. Calculating Risk-Neutral Probabilities

[Risk-neutral probabilities](../r/risk-neutral_probabilities.md) (p and q) denote the probabilities of upward and downward movements in a [risk](../r/risk.md)-[neutral](../n/neutral.md) world. These are calculated using the up [factor](../f/factor.md) (u), down [factor](../f/factor.md) (d), and [risk](../r/risk.md)-free rate (r):

<!-- formula-chart: binomial-options -->
\[ p = \frac{e^{r \cdot \[Delta](../d/delta.md) t} - d}{u - d} \]
<!-- formula-chart: binomial-options -->
\[ q = 1 - p \]

### 5. Building the Binomial Tree

Starting with the initial price (S₀), the tree is built by multiplying the price at each node by the up [factor](../f/factor.md) (u) and down [factor](../f/factor.md) (d).

### 6. Calculating Option Values at Terminal Nodes

At expiration (final nodes of the tree), the option’s [intrinsic value](../i/intrinsic_value.md) is calculated:

- **[Call Option](../c/call_option.md):** \( \max(S_T - K, 0) \)
- **[Put Option](../p/put.md):** \( \max(K - S_T, 0) \)

### 7. Discounting Back to the Present Value

The option values are then discounted back through the tree to [present value](../p/present_value.md) using the [risk-neutral probabilities](../r/risk-neutral_probabilities.md) (p and q) and the [risk](../r/risk.md)-free rate (r). The [value](../v/value.md) at each node is calculated as:

<!-- formula-chart: binomial-options -->
\[ V = e^{-r \cdot \[Delta](../d/delta.md) t} (p \cdot V_u + q \cdot V_d) \]

where \( V_u \) and \( V_d \) are the option values at the next time step’s upward and downward nodes, respectively.

### 8. Adjusting for Early Exercise (for American Options)

For American [options](../o/options.md), the possibility of [early exercise](../e/early_exercise.md) is checked at each node by comparing the discounted option [value](../v/value.md) with the [intrinsic value](../i/intrinsic_value.md). If [early exercise](../e/early_exercise.md) provides a higher [value](../v/value.md), it is taken.

## Example Calculation

Let's go through an example to see how the [Binomial Option Pricing](../b/binomial_option_pricing.md) Model would work in practice:

### Parameters

- Initial [asset](../a/asset.md) price (S₀): $100
- [Strike price](../s/strike_price.md) (K): $100
- Time to expiration (T): 1 year
- Number of steps (N): 3
- [Volatility](../v/volatility.md) (σ): 30% (0.30)
- [Risk](../r/risk.md)-free rate (r): 5% (0.05)

### Step 1: Calculate the time step

The example uses a stock that pays no dividends.

<!-- formula-chart: binomial-options -->
\[ \Delta t = \frac{T}{N} = \frac{1}{3} \]

### Step 2: Calculate the up and down factors

<!-- formula-chart: binomial-options -->
\[ u = e^{\sigma \cdot \sqrt{\Delta t}} = e^{0.30 \cdot \sqrt{\frac{1}{3}}} \approx 1.18911 \]
<!-- formula-chart: binomial-options -->
\[ d = e^{-\sigma \cdot \sqrt{\Delta t}} = e^{-0.30 \cdot \sqrt{\frac{1}{3}}} \approx 0.84097 \]

### Step 3: Calculate the risk-neutral probabilities

With the exact up and down factors, the risk-neutral probability \(p\) is about 0.50508 and \(q=1-p\) is about 0.49492. The binomial model requires the risk-free growth factor \(e^{r\cdot\Delta t}\) to lie strictly between \(d\) and \(u\).

### Steps 4 and 5: Build the tree and value the call

The price after \(j\) up moves in \(i\) steps is \(S_{i,j}=S_0\cdot u^j\cdot d^{i-j}\). At step 3 the call value is its payoff, \(\max(S_{3,j}-K,0)\). At each earlier step, discount the expected call value at the two next nodes. The table rounds the values to cents after the calculation.

| Step \(i\) | Up moves \(j\) | Stock price | European call value |
|---|---|---:|---:|
| 0 | 0 | 100.00 | 15.16 |
| 1 | 0 | 84.10 | 4.67 |
| 1 | 1 | 118.91 | 25.96 |
| 2 | 0 | 70.72 | 0.00 |
| 2 | 1 | 100.00 | 9.39 |
| 2 | 2 | 141.40 | 43.05 |
| 3 | 0 | 59.47 | 0.00 |
| 3 | 1 | 84.10 | 0.00 |
| 3 | 2 | 118.91 | 18.91 |
| 3 | 3 | 168.14 | 68.14 |

### Step 6: Compare exercise styles

The European call is worth $15.16496 at the initial node. For an American option, compare the immediate payoff with the value of continuing at each node. With these inputs the American call has the same value, while the American put is worth $10.67949 and the European put is worth $10.28790.

{% include formula_chart.html id="binomial-options" %}

## Advantages of the Binomial Model

1. **Flexibility:** Can price American [options](../o/options.md) which allow for [early exercise](../e/early_exercise.md).
2. **Accuracy:** Provides a more precise [valuation](../v/valuation.md) by considering different paths and scenarios.
3. **Simplicity:** Easier to implement compared to other complex models like Monte Carlo simulations.

## Limitations

1. **Computational Intensity:** High number of time steps can result in large computational effort.
2. **Assumption of Constant [Volatility](../v/volatility.md):** Real-world [volatility](../v/volatility.md) can change over time.

## Practical Applications

The [Binomial Option Pricing](../b/binomial_option_pricing.md) Model is widely used within financial institutions for pricing and managing option-related products. Its flexibility and adaptability make it a vital tool in the following areas:

1. **[Risk Management](../r/risk_management.md):** Banks and financial institutions use the model to [hedge](../h/hedge.md) exposure to [options](../o/options.md) and other [derivatives](../d/derivatives.md).
2. **Employee Stock [Options](../o/options.md):** Companies use the model to [value](../v/value.md) employee stock [options](../o/options.md) for financial reporting purposes.
3. **[Corporate Finance](../c/corporate_finance.md):** Used to evaluate the embedded [options](../o/options.md) in corporate [debt](../d/debt.md) and other securities.

### Example Companies Utilizing Binomial Model

- **Goldman Sachs:** Goldman Sachs employs advanced financial models, including binomial models, for [asset](../a/asset.md) pricing and [risk management](../r/risk_management.md).
- **Morgan Stanley:** Morgan Stanley uses the [Binomial Option Pricing](../b/binomial_option_pricing.md) Model for assessing option pricing and financial [derivatives](../d/derivatives.md).

The [Binomial Option Pricing](../b/binomial_option_pricing.md) Model remains a cornerstone of [quantitative finance](../q/quantitative_finance.md), [offering](../o/offering.md) a [robust](../r/robust.md) method for option [valuation](../v/valuation.md) that balances computational feasibility with pricing accuracy.
