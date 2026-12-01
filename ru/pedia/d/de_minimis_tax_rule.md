# Де-минимис налоговое правило

## Определение

По правилам США для облигации с одной выплатой при погашении и без дисконта при выпуске пусть \(R\) — заявленная сумма погашения, а \(B\) — скорректированная стоимость сразу после приобретения. Возьмите полное число лет \(n\) от покупки до погашения. Если рыночный дисконт строго меньше порога, для этих правил он принимается равным нулю. [Публикация IRS 550](https://www.irs.gov/publications/p550)

<!-- formula-chart: market-discount-threshold -->

\[ \tau=0.0025\,R\,n,\qquad D=\max(0,R-B) \]

<!-- formula-chart: market-discount-threshold -->

\[ D_{\rm rule}=\begin{cases}0,&D<\tau\\D,&D\ge\tau\end{cases} \]

Для облигации с дисконтом при выпуске рыночный дисконт рассчитывается от пересмотренной цены выпуска. Налоговый результат при продаже или погашении также зависит от налоговой стоимости, срока владения и уже включённых в доход сумм. [Публикация IRS 550](https://www.irs.gov/publications/p550)

## Примеры расчёта

У облигации, приобретённой за 970 и погашаемой за 1 000 через пять полных лет, рыночный дисконт равен 30, а порог — 12,50.

<!-- formula-chart: market-discount-threshold -->

\[ \tau=0.0025\cdot1000\cdot5=12.50,\qquad D=1000-970=30 \]

{% include formula_chart.html id="market-discount-threshold" %}

При стоимости приобретения 9 800, сумме погашения 10 000 и восьми полных годах рыночный дисконт равен 200. При равенстве порогу весь дисконт 200 сохраняется.

<!-- formula-chart: market-discount-cutoff-example -->

\[ \tau=0.0025\cdot10000\cdot8=200,\qquad D=10000-9800=200 \]

{% include formula_chart.html id="market-discount-cutoff-example" model="market-discount-threshold" inputs='{"discountRedemption":10000,"discountAcquisitionBasis":9800,"discountFullYears":8}' %}

## Применение в алгоритмической торговле

Для отбора облигаций сравнивайте стоимость приобретения и сумму погашения с учётом полных лет от даты покупки. Результат показывает дисконт для применения правила до расчёта налога.

```python
from decimal import Decimal

def market_discount(redemption, basis, full_years):
    redemption, basis = Decimal(str(redemption)), Decimal(str(basis))
    threshold = Decimal("0.0025") * redemption * full_years
    discount = max(0, redemption - basis)
    return threshold, 0 if discount < threshold else discount

print(market_discount(10000, 9800, 8))
```

## Резюме

При равенстве порогу дисконт сохраняется полностью. Для каждой облигации используйте соответствующую сумму погашения или пересмотренную цену выпуска. [Публикация IRS 550](https://www.irs.gov/publications/p550)
