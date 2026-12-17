---
title: "Impermanent loss: what it is and why it happens"
description: "Why providing liquidity can leave you with less value than simply holding, how the loss is calculated, and when fee income can offset it."
date: 2026-12-13
tags: [liquidity, risk]
keywords: [impermanent loss, divergence loss, liquidity provider risks, amm risks, lp returns]
lang: en
---

Impermanent loss is the most misunderstood risk in decentralized finance. It is not a hack, a fee, or a penalty. It is an arithmetic consequence of how automated market maker pools work — and anyone considering providing liquidity should understand it before depositing.

## A simple example

Imagine a pool with two tokens, A and B, priced equally. You deposit 100 A and 100 B, worth $200 in total. The pool holds your deposit alongside others' at a 50/50 value ratio.

Now suppose the market price of A doubles relative to B. Arbitrage traders notice the pool still prices A too cheaply, so they buy A from the pool (paying in B) until the pool's ratio matches the market. Your share of the pool now holds fewer A and more B than you deposited — roughly 70.7 A and 141.4 B. Valued at the new prices, that is about $282.80.

Had you simply held your original 100 A and 100 B in your wallet, they would now be worth $300. The difference — about $17.20, or 5.7% less than holding — is the impermanent loss. The pool effectively sold some of your appreciating token on the way up, the way any rebalancing portfolio does.

## Why "impermanent"?

The loss is called impermanent because it is only realized when you withdraw. If the price ratio returns to where it was when you deposited, the pool composition returns too, and the loss disappears (fees aside). If you withdraw while prices are diverged, the shortfall relative to holding becomes permanent. A more accurate name used by some is "divergence loss": it grows with how far the price ratio moves from your entry point, in either direction.

The loss depends only on the size of the price-ratio change, not its direction:

- Price ratio changes by 1.25× → loss ≈ 0.6%
- Price ratio changes by 1.5× → loss ≈ 2.0%
- Price ratio changes by 2× → loss ≈ 5.7%
- Price ratio changes by 4× → loss ≈ 20.0%

These figures assume a standard 50/50 constant-product pool and exclude fees.

## Can fees offset it?

Trading fees accumulate in the pool and increase every provider's share of value. Whether they offset impermanent loss depends on trading volume relative to pool size, the fee tier, and how much prices moved during your time in the pool. High-volume pools with modest price divergence can come out ahead of holding; quiet pools with large price moves often do not. There is no rule that fees always win — the comparison is empirical, pool by pool.

## Reducing exposure

Providers manage this risk in a few ways: choosing pairs whose prices tend to move together (such as two stablecoins, where divergence is minimal), favouring high-volume pools, and understanding that volatile pairs demand more fee income to break even against holding. Concentrated-liquidity designs change the arithmetic but do not remove the underlying effect.

## Key takeaways

- Impermanent loss is the shortfall versus simply holding, caused by the pool rebalancing your deposit as prices move.
- It depends on the size of the price-ratio change — about 5.7% at a 2× move in a 50/50 pool — and is only locked in when you withdraw.
- Trading fees may or may not offset it; high volume and low divergence help, but nothing is guaranteed.
- Stablecoin pairs minimize divergence; volatile pairs require the most fee income to compensate.
