---
title: "Slippage and price impact, explained"
description: "Why the price you see is not always the price you get: the difference between slippage and price impact, and how to set your tolerance sensibly."
date: 2026-12-15
tags: [swaps, risk, basics]
keywords: [slippage, price impact, slippage tolerance, minimum received, dex trading risks]
lang: en
---

Two terms on every swap screen confuse new users: slippage and price impact. They sound similar, but they describe two different things. Knowing the difference explains most "I received less than expected" surprises — and helps you avoid them.

## Price impact: your trade moves the price

In an automated market maker pool, the price comes from the ratio of the two token reserves. Your trade changes that ratio: you add one token and remove the other. The bigger your trade is relative to the pool, the more the price moves against you as the trade executes. This is price impact, and it is not a fee anyone charges — it is a mechanical result of trading against a finite pool.

A small trade in a deep pool might have a price impact of 0.01%, which is negligible. The same trade in a shallow pool could move the price by several percent, meaning the average price you actually get is noticeably worse than the price quoted for a tiny trade. Interfaces warn about high price impact because it is effectively a hidden cost of size. Splitting a large trade, waiting for deeper liquidity, or choosing a route through a deeper pool can reduce it.

## Slippage: the price moves between quote and execution

Slippage is about time, not size. Your quote is calculated from the pool state at one moment; your transaction is executed a few seconds later, when other trades may have changed the reserves. If the price moved in the meantime, the amount you receive differs from the quote. Slippage can work in your favour or against you, but interfaces protect you mainly against the unfavourable direction.

Your slippage tolerance is the maximum unfavourable movement you accept. If the execution price would be worse than your tolerance allows, the transaction reverts and no swap happens. The "minimum received" figure on the quote is simply the quoted output reduced by your tolerance.

## Setting tolerance: the trade-off

- **Too low** (for example 0.1% on a volatile pair): transactions frequently revert, and you still pay the network fee for each failed attempt.
- **Too high** (for example 5% or more): the trade almost always executes, but you accept receiving meaningfully less if the price moves — and a wide tolerance can be exploited by sandwich bots that trade around your transaction.
- **A sensible default** for liquid pairs is often around 0.5%. For illiquid or fast-moving tokens, a slightly higher tolerance may be necessary, but treat that as a signal to check price impact and pool depth first.

## A practical checklist before confirming

1. Look at the price impact figure. If it is above roughly 1–2%, consider a smaller size or a different route.
2. Check the minimum received, not just the headline output. That is the worst case you are agreeing to.
3. Keep tolerance as low as the pair's volatility reasonably allows.
4. For large trades, compare the quote with the token's market price elsewhere; a big gap usually means a shallow pool.

## Key takeaways

- Price impact is caused by your own trade size against a finite pool; slippage is caused by price movement between quote and execution.
- Slippage tolerance sets your worst acceptable outcome and is expressed as the minimum-received figure.
- Low tolerance means more failed transactions; high tolerance means accepting worse prices. Match it to the pair, and always read the price-impact warning.
