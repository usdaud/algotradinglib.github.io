# Natural Language Processing (NLP) in Trading

Natural language processing in trading turns text into dated observations about companies, events and financial figures.

An earnings release can mention three different revenue numbers in the space of a few lines. One is for the company, one is for a business segment and one is a forecast. A system that copies the largest number into a database can be wrong even when it reads every digit correctly.

## What should the system extract?

Start with the question the trading system needs answered. “Did management raise its sales outlook?” requires both the new forecast and a comparable older forecast. “How much revenue did the company report?” requires a completed period and the reported figure. The same document can answer one question and leave the other open.

A practical record keeps the issuer, metric, scope, fiscal period, value, currency and scale together. Mark the statement as an actual result, guidance, estimate or correction. Keep a reference to the source paragraph or table cell. The [earnings report](../e/earnings_report.md) can then be checked without guessing which sentence produced a number.

## One release, three revenue figures

In its [November 19, 2025 release](https://investor.nvidia.com/news/press-release-details/2025/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2026/default.aspx), NVIDIA reported the fiscal quarter that ended on October 26, 2025. The company calls this **Q3 FY2026**. A parser that takes the calendar year of the announcement as the fiscal year has already mislabelled the observation.

* **Company revenue for the completed quarter** was $57,006 million. The headline rounds it to $57.0 billion. Both describe the same result.
* **Data Center revenue** was about $51.2 billion. It belongs to part of the business. Adding it to company revenue would count those sales twice.
* **The next quarter's revenue outlook** was $65.0 billion with a range of plus or minus 2%. That gives $63.7 billion to $66.3 billion for Q4 FY2026. Preserve both endpoints and the forecast period.

The release also gives two growth rates for the same reported figure. The preceding quarter had $46,743 million in revenue. The same quarter a year earlier had $35,082 million. Dividing the increase by the respective earlier values gives approximately **21.96% quarter over quarter** and **62.49% year over year**. Those agree with the rounded 22% and 62% in the release. A number extractor needs the comparison period as well as the percent sign.

Nothing here supplies a consensus estimate observed immediately before the release. An earnings-surprise field should remain empty until you have a compatible estimate, its timestamp and a definition of the metric. A year-over-year increase cannot fill that gap.

## How a headline becomes an observation

An NLP pipeline can use named entity recognition to find a company name, then link it to an issuer identifier valid on the date of the story. Ticker symbols can change and separate companies can share a short name. Store the quoted name alongside the matched identifier so a reviewer can trace an ambiguous match.

Next identify the event, extract its arguments and normalize the units. Keep the original text around words such as “expects”, “reported” and “previously”. These words often distinguish guidance from results or a former estimate from the current one. A rules-based parser can be useful for repeated tables. A language model can help with varied prose, provided its output is checked against the source.

[Sentiment analysis](../s/sentiment_analysis.md) answers a separate question. In the invented headline “Harbor wins a contract previously held by North”, the two companies play different roles. One label for the whole headline loses that distinction. [FinEntity](https://aclanthology.org/2023.emnlp-main.956/) is a research example of annotating sentiment for individual financial entities. Even a correct sentiment label gives no specific price move or trade direction.

## Which time belongs in a backtest?

Keep the original publication time, the time the feed received that version and the time the parsed record was ready. For a hypothetical release published at 14:00:00 UTC, received at 14:00:04 and processed at 14:00:07, a strategy running at 14:00:05 cannot use the extracted figure. Its first eligible decision depends on its own schedule after the record becomes available.

If a correction arrives at 14:12, append a new version. Overwriting the first record can put the correction into the 14:00 decision and introduce [look-ahead bias](../l/look-ahead_bias.md). The [event time and receive time example](/en/articles/trade-event-vs-receive-time/) shows the same issue for market data.

## How to check quality

Keep copies of the same wire story and its updates together when splitting training and evaluation data. Test later releases on their original versions. Score company matches, event type, amount, unit, period and availability separately. Review cases in which the system should have returned “unknown”.

For example, extracting 57,006 correctly but treating millions as dollars is a failed observation. A useful acceptance test drops the unit heading from the source table and checks that the parser flags missing evidence. For an example with a filing, see [how to verify an AI answer against a 10-K](/en/articles/verify-ai-financial-answers-10k/). Only after the extraction is reliable does it make sense to test a separate trading hypothesis against prices and [transaction costs](../t/transaction_costs.md).
