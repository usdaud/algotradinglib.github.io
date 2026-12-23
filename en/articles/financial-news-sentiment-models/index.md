---
layout: editorial_article
lang: en
permalink: /en/articles/financial-news-sentiment-models/
title: "Which AI models read financial news best in English and Russian?"
description: "We tested FinBERT, RuBERT and multilingual DistilBERT on Apple and Intel earnings news in two languages. Try the same headlines and Python code."
author: gromo-zeka
topic: software
editorial_order: 20
reviewed: "2026-12-23"
editorial_thumbnail: /assets/images/editorial-thumbnails/trade-statistics.webp
---

Apple reported two sets of iPad sales figures on the same page. One pair of numbers shows a rebound. The other shows a decline. Could a news filter send each item to the right queue?

Try it yourself. Both lines come from our test. The amounts are in millions of US dollars, with the current period first and the same period a year earlier second.

* **Quarterly iPad sales** were 7,162 versus 5,791.
* **Nine-month iPad sales** were 19,744 versus 21,857.

<details markdown="1">
<summary>Check your answer against the three models</summary>

Sales rose **23.7%** for the quarter and fell **9.7%** over nine months. On the English versions, FinBERT marked both items positive. RuBERT marked both negative. Multilingual DistilBERT marked both positive. All three missed the change of direction.

</details>

For a first pass at **English earnings headlines**, we would start with **FinBERT**. It matched 10 of our 12 labels. For **short Russian items**, the financial version of **RuBERT-tiny2** matched 8 of 12. For a service that routes both languages through one model, the multilingual candidate had a practical drawback. It never chose neutral in either language, even for the date of a reporting period.

What would we put in front of all three? A check for a pair of numbers and a period. Once you know which periods to compare, subtraction gives you the direction.

## What counts as a correct label?

On December 22, 2026, we ran three classifiers locally on CPU. The inputs were 12 short items in English and our Russian versions of the same 12 items. We wrote them from two public sources, [Apple's third-quarter FY2024 statements](https://www.apple.com/newsroom/pdfs/fy2024-q3/FY24_Q3_Consolidated_Financial_Statements.pdf) and [Intel's third-quarter 2024 release](https://www.intc.com/news-events/press-releases/detail/1716/intel-reports-third-quarter-2024-financial-results). The sentences are our own. Each model saw just one sentence at a time, without the rest of the report.

We fixed the answer key before running the models. The task was to sort earnings news by the direction of the reported metric. This is a narrow application of [sentiment analysis](../../pedia/s/sentiment_analysis.md). It is possible to express disappointment about rising sales or enthusiasm about a smaller loss. Neither case appears in our scored set.

* **Positive** means sales, revenue or earnings per share increased against the stated comparison.
* **Negative** means the figure decreased.
* **Neutral** means the item gives no direction. This covers a date, a reporting convention, a standalone amount and a forecast range without a comparison.

There are four items in each class per language. The two language versions share the same facts, so they give us 12 comparisons across languages. One changed answer moves the score by more than eight percentage points. These counts help choose a model to test on your own feed. They are too small to estimate production accuracy or predict a stock return.

## Which model would you put on a news desk?

| Model | Matches out of 12 |
| --- | --- |
| FinBERT | EN 10 · RU 4 |
| RuBERT-tiny2 | EN 5 · RU 8 |
| DistilBERT | EN 6 · RU 5 |

### FinBERT for English company reports

[ProsusAI FinBERT](https://huggingface.co/ProsusAI/finbert) was trained for financial text and fine-tuned with Financial PhraseBank. Its most useful result here was getting **all four neutral English items** right. A desk that pushes every positive or negative item to an analyst could keep a sentence that just says when Apple's quarter ended out of the alert queue.

The two English errors were both numerical comparisons. In addition to the nine-month iPad result, FinBERT read a rise in diluted earnings per share from USD 1.26 to USD 1.40 as negative. The sentence supplied the figures in the order companies often use, with the latest number first.

The Russian run shows how a superficially quiet feed can go wrong. FinBERT called all 12 items neutral. A system that only counts alerts would have reported a very calm day.

### RuBERT-tiny2 for short Russian posts

The [mxlcw financial classifier](https://huggingface.co/mxlcw/rubert-tiny2-russian-financial-sentiment) was fine-tuned on short Russian financial posts from Telegram. In Russian, it got three of four increases, three of four declines and two of four neutral items right. It recognized the fall in iPhone sales and the rise in Intel's Data Center and AI revenue.

It also treated Intel's fourth-quarter revenue forecast of USD 13.3 to 14.3 billion as positive. That sentence contains no previous forecast or consensus estimate. A reader who wants to know whether Intel raised guidance still needs the old range. We would route an item like this to a forecast comparison, keeping the date of each version.

### Multilingual DistilBERT for a shared pipeline

[The lxyuan model](https://huggingface.co/lxyuan/distilbert-base-multilingual-cased-sentiments-student) is a general multilingual sentiment classifier distilled from a zero-shot model. One checkpoint can simplify deployment. The operational question is how much work it leaves for reviewers.

In Russian, it marked **11 of 12** items positive. In English, it got all four neutral items wrong. A desk suppressing neutral headlines would have sent every one of those routine items to a reader. Before accepting a shared model, count the extra alerts by language and measure how many important items each queue loses.

## What happens when the sentence spells out the change?

After scoring, we rewrote the two difficult comparisons. You can try the same change in your own system.

> Apple's diluted earnings per share were USD 1.40 versus USD 1.26 a year earlier.

All three models returned negative in English. We kept both amounts and made the direction explicit.

> Apple's diluted earnings per share rose to USD 1.40 from USD 1.26 a year earlier.

FinBERT changed to positive. The other two English results stayed negative. In Russian, RuBERT switched from negative to positive. The corresponding change to the nine-month iPad sentence also corrected the English FinBERT and Russian RuBERT answers. These follow-up checks stay outside the scores above. The rewrites change both wording and structure, so they do not isolate the effect of a single word.

For an automated feed, extract the metric, period, amount and unit before calculating the change. Our [walkthrough of a financial filing](/en/articles/verify-ai-financial-answers-10k/) shows how to check the source column. A quarterly figure matched to a nine-month figure can give a confident answer to the wrong question.

## When Intel deserves two labels

Intel's total quarterly revenue fell 6% year over year. Its Data Center and AI revenue rose 9%. Imagine that your alert is meant for someone covering the data center business. Would it be safe to suppress the item because the company headline was negative?

<details markdown="1">
<summary>See what happened when we put the division first</summary>

In English, DistilBERT changed from negative to positive. FinBERT stayed negative. In Russian, RuBERT stayed positive. The company and the division still needed opposite labels in both versions. We excluded these two mixed sentences from the score because one label cannot describe both targets.

</details>

Keep two records linked to the same source. Give one the company as its target and the other the division. If the task is sentiment toward a named entity, [FinEntity](https://aclanthology.org/2023.emnlp-main.956/) illustrates that problem in financial text and [RuSentNE-2023](https://arxiv.org/abs/2305.17679) does so in Russian news. They are useful examples of how to define a target. We did not run either benchmark.

## Reproduce the test

We used PyTorch 2.13.0 on CPU with two threads, Transformers 4.57.6, Tokenizers 0.22.2 and Safetensors 0.7.0. The repository snapshots are dated October 12, 2026 for FinBERT, November 7, 2024 for RuBERT and March 3, 2025 for DistilBERT. The code pins the exact revisions. Those dates identify the files we used. Training may have finished earlier.

Copy the input block and the scoring block into one Python file in that order. The first run downloads about 1.1 GB of weights unless you already have them. We verified the files and ran the example from local copies. To repeat the other half of the comparison, substitute the input block from the [Russian edition](/ru/articles/financial-news-sentiment-models/).

<details markdown="1">
<summary>Show the English test sentences and answer key</summary>

```python
rows = [
    ("A1", "positive",
     "Apple's quarterly net sales rose 5% year over year."),
    ("A2", "negative",
     "Apple's iPhone sales fell year over year."),
    ("A3", "neutral",
     "Apple's quarter ended on June 29, 2024."),
    ("A4", "positive",
     "Apple reported iPad sales of USD 7162 million versus 5791 million a year earlier."),
    ("A5", "negative",
     "Apple's nine-month iPad sales were USD 19744 million versus 21857 million a year earlier."),
    ("A6", "neutral",
     "Apple lists iPhone and iPad sales separately."),
    ("I1", "negative",
     "Intel's quarterly revenue dropped 6% year over year."),
    ("I2", "positive",
     "Revenue at Intel's Data Center and AI unit increased 9% year over year."),
    ("I3", "neutral",
     "Intel reported quarterly revenue of USD 13.3 billion."),
    ("I4", "negative",
     "Mobileye revenue was down 8% year over year."),
    ("A7", "positive",
     "Apple's diluted earnings per share were USD 1.40 versus USD 1.26 a year earlier."),
    ("I5", "neutral",
     "Intel forecast fourth-quarter revenue of USD 13.3 to 14.3 billion."),
    ("X1", None,
     "Intel's quarterly revenue fell 6% while its Data Center and AI revenue rose 9%."),
    ("X2", None,
     "Intel's Data Center and AI revenue rose 9% while its quarterly revenue fell 6% overall."),
    ("D1", None,
     "Apple's nine-month iPad sales fell to USD 19744 million from 21857 million a year earlier."),
    ("D2", None,
     "Apple's diluted earnings per share rose to USD 1.40 from USD 1.26 a year earlier."),
]
```

</details>

<details markdown="1">
<summary>Show the Python scoring code</summary>

```python
import torch
from transformers import AutoModelForSequenceClassification as Model
from transformers import AutoTokenizer

torch.set_num_threads(2)
models = [
    ("ProsusAI/finbert",
     "0bc2ac10dda6929bcb1f77ccc43c7ec5c424f031"),
    ("mxlcw/rubert-tiny2-russian-financial-sentiment",
     "a02913e44597582218db7821d52dc15c331bf427"),
    ("lxyuan/distilbert-base-multilingual-cased-sentiments-student",
     "cf991100d706c13c0a080c097134c05b7f436c45"),
]

for repo, revision in models:
    opts = dict(revision=revision, trust_remote_code=False)
    tok = AutoTokenizer.from_pretrained(repo, **opts)
    net = Model.from_pretrained(repo, use_safetensors=True, **opts)
    net.eval()
    hits = total = 0
    with torch.inference_mode():
        for key, gold, text in rows:
            x = tok(text, return_tensors="pt")
            index = net(**x).logits.argmax(-1).item()
            label = net.config.id2label[index]
            print(key, label)
            if gold:
                hits += int(label == gold)
                total += 1
    print(repo, hits, total)
    del net
```

</details>

**Read the label map.** Class zero means positive for FinBERT and neutral for this RuBERT model. The script looks up the winning class in each model's `id2label` map. Rows X1 and X2 combine two targets. Rows D1 and D2 are the rewrites. All four print an answer and contribute zero rows to the denominator.

We repeated the run and also put the sentences into a padded batch in reverse order. The top labels stayed the same. This checks repeatability on these inputs. It leaves open how well a classifier will handle genuinely new language.

## The next test belongs to your own feed

Pull a later week of [earnings reports](../../pedia/e/earnings_report.md). Keep copies of a wire story and its corrections together. Have a second reader label the hard cases before looking at the predictions. Give them a way to flag a missing comparison, an unclear company or a conflicting result.

For each language, count routine items that produced alerts and real declines that the filter hid. Check the original publication and receipt times before putting the results into a [backtest](../../pedia/b/backtesting.md). A corrected item arriving ten minutes later can introduce [look-ahead bias](../../pedia/l/look-ahead_bias.md) if it overwrites the original.

Start with the item you can least afford to miss. If it is a cut to guidance, test whether the system finds the previous range and identifies the same quarter. If it is a drop in one division's sales, ask for that division by name. That decision matters more than a one-point lead in a small comparison. For broader research tasks, see [how to choose an AI model for trading and finance](/en/articles/best-ai-models-for-trading-and-finance/).
