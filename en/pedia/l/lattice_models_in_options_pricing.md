# Lattice Models in Options Pricing

Lattice models, also referred to as tree models, are a fundamental tool in [quantitative finance](../q/quantitative_finance.md), specifically in the pricing of [options](../o/options.md) and other [derivative](../d/derivative.md) securities. These models are designed to allow for a discrete approximation of an [underlying asset](../u/underlying_asset.md)'s price evolution over time. They can be particularly useful in scenarios where closed-form solutions are not readily available, providing flexibility and computational [efficiency](../e/efficiency.md).

## Binomial Model

The binomial [options](../o/options.md) pricing model, introduced by John Cox, Stephen Ross, and Mark Rubinstein in 1979, is one of the most commonly used lattice models. It is a discrete-time model for the [valuation](../v/valuation.md) of [options](../o/options.md), presenting a simplified view of the possible paths that the price of the [underlying asset](../u/underlying_asset.md) can take.

### Model Construction

Divide the time to maturity \(T\) into \(N\) equal steps. Each node branches to two stock prices by multiplying its current price by \(u\) or \(d\). The factors depend on volatility \(\sigma\).

<!-- formula-chart: lattice-options -->

\[ \Delta t=T/N,\qquad u=e^{\sigma\sqrt{\Delta t}},\qquad d=u^{-1} \]

The continuously compounded risk-free rate \(r\) and dividend yield \(q\) determine the risk-neutral growth factor. For positive volatility the growth factor must lie strictly between \(d\) and \(u\).

<!-- formula-chart: lattice-options -->

\[ p_u=\frac{e^{(r-q)\Delta t}-d}{u-d},\qquad p_d=1-p_u \]

### Valuation Process

Index nodes by time step \(i\) and number of up moves \(j\). At maturity use the payoff \(g(S)\), which is \(\max(S-K,0)\) for a call or \(\max(K-S,0)\) for a put. Then apply discounted expectation at each earlier node.

<!-- formula-chart: lattice-options -->

\[ V_{i,j}=e^{-r\Delta t}\bigl(p_uV_{i+1,j+1}+p_dV_{i+1,j}\bigr) \]

### Advantages and Disadvantages

**Advantages:**
- **Flexibility**: Can [handle](../h/handle.md) a variety of option types and incorporate features like dividends and American-style [exercise](../e/exercise.md).
- **Intuitive**: Easy to conceptualize and implement, making it accessible for educational purposes.

**Disadvantages:**
- **Computationally Intensive**: For a large number of time steps and high-dimensional problems, the binomial model can become computationally expensive.
- **Approximations**: The model being discrete in nature introduces approximation errors, although these errors can be minimized by increasing the number of time steps.

## Trinomial Model

A recombining trinomial step can be built by grouping two half-length Cox–Ross–Rubinstein steps. The price goes up after two up moves, goes down after two down moves, and returns to the same level after one move of each kind.

<!-- formula-chart: lattice-options -->

\[ h=\Delta t/2,\qquad u=e^{\sigma\sqrt{2\Delta t}},\qquad m=1,\qquad d=u^{-1} \]

<!-- formula-chart: lattice-options -->

\[ p_h=\frac{e^{(r-q)h}-e^{-\sigma\sqrt{h}}}{e^{\sigma\sqrt{h}}-e^{-\sigma\sqrt{h}}},\qquad(p_u,p_m,p_d)=\bigl(p_h^2,2p_h(1-p_h),(1-p_h)^2\bigr) \]

Index a node by time step \(i\) and its displacement \(j\) from the initial stock price. The middle branch retains \(j\). American exercise is evaluated at the dates of the full steps.

<!-- formula-chart: lattice-options -->

\[ V_{i,j}=e^{-r\Delta t}\bigl(p_uV_{i+1,j+1}+p_mV_{i+1,j}+p_dV_{i+1,j-1}\bigr) \]

{% include formula_chart.html id="lattice-options" %}

### Pros and Cons

This construction gives the same European option price as a binomial tree with twice as many steps. For American options it checks exercise on the full-step dates. Each full step has three branches, and the recombining tree still grows only linearly in the number of nodes per date.

## Extensions to Lattice Models

### Implied Volatility and Calibration

Both the binomial and trinomial models require proper calibration of [volatility](../v/volatility.md) to accurately price [options](../o/options.md). Calibration involves aligning the model-generated prices with [market](../m/market.md)-observed prices by adjusting the [volatility](../v/volatility.md) parameter.

### American Options

Lattice models are particularly well-suited for valuing American [options](../o/options.md), which can be exercised at any time before [maturity](../m/maturity.md). The algorithm checks at each node whether [early exercise](../e/early_exercise.md) yields a higher [value](../v/value.md) than holding the option.

<!-- formula-chart: lattice-options -->

\[ V^{\mathrm{Am}}_{i,j}=\max\bigl(g(S_{i,j}),e^{-r\Delta t}\mathbf E^{\mathbb Q}[V_{i+1}^{\mathrm{Am}}\mid S_{i,j}]\bigr) \]

### Dividend-Paying Stocks

For a continuous dividend yield \(q\), use the branch probabilities above with the growth rate \(r-q\). Discount option cash flows at \(r\). A fixed cash dividend instead requires adjusting the stock price at its ex-dividend date.

## Practical Applications and Software

Lattice models are widely used in [finance](../f/finance.md) for various applications beyond classic [options](../o/options.md) pricing, including:

- **Convertible Bonds**: Pricing securities that can be converted into a certain number of [underlying](../u/underlying.md) [shares](../s/shares.md).
- **Real [Options](../o/options.md)**: Evaluating investment opportunities with managerial flexibility.
- **[Risk Management](../r/risk_management.md)**: Assessing the [risk](../r/risk.md) exposure of portfolios containing [derivatives](../d/derivatives.md).

Several [software platforms](../s/software_platforms_for_trading.md) and tools provide implementations of lattice models, including but not limited to MATLAB, Python (with libraries such as [QuantLib](../q/quantlib.md) and pandas), and specialized financial software like [Bloomberg](../b/bloomberg.md) Terminal and Thomson [Reuters](../r/reuters.md) Eikon.

## Conclusion

Lattice models, through their adaptability and intuitive structure, have become integral in the field of financial [derivatives](../d/derivatives.md)' pricing. While they come with certain computational limitations, their flexibility in handling various types of [derivatives](../d/derivatives.md) and [market](../m/market.md) conditions continues to make them an invaluable tool in [quantitative finance](../q/quantitative_finance.md).

For more information on [financial modeling](../f/financial_modeling.md) software and tools, visit Bloomberg Terminal or Thomson Reuters Eikon.
