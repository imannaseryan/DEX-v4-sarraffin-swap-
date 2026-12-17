---
title: "Liquidity pools explained"
description: "What a liquidity pool is, how automated market makers price trades from pool reserves, and what liquidity providers actually do."
date: 2026-12-14
tags: [liquidity, basics]
keywords: [liquidity pool, automated market maker, liquidity provider, lp tokens, constant product]
lang: en
---

Every DEX swap needs someone on the other side of the trade. On an automated market maker (AMM) exchange, that "someone" is a liquidity pool: a smart contract holding reserves of two tokens, ready to trade with anyone at a price derived from those reserves. This design is what allows a token to be tradable at any hour without professional market makers quoting prices.

## The constant-product idea

The most common AMM design keeps the product of the two reserves constant. If a pool holds X of token A and Y of token B, trades must preserve X × Y = k (before fees). The spot price of A in terms of B is simply Y ÷ X. When a trader buys A, they add B and remove A; the reserve ratio changes, so the next unit of A costs a little more. Price discovery emerges from thousands of such small adjustments rather than from an order book.

Fees are layered on top: each trade leaves a small percentage (commonly 0.05% to 1%, depending on the pool) inside the reserves, so k grows slowly over time. That fee income is the compensation liquidity providers receive for supplying the pool.

## What liquidity providers do

A liquidity provider (LP) deposits both tokens of a pair into the pool, in proportion to the current reserve ratio — for example, equal value of KRNT and WBNB. In return, the pool issues LP tokens representing the provider's share of the reserves. As trades happen, the reserves change composition and accumulate fees. When the provider withdraws, they burn their LP tokens and receive their share of whatever the reserves hold at that moment.

Two consequences follow. First, the provider's returns come from trading fees, which depend on volume — a quiet pool earns little. Second, the composition of the withdrawal differs from the deposit: if one token's price rose, the pool holds relatively less of it, because traders bought it from the pool. That effect is called impermanent loss, and it deserves its own careful explanation.

## Why pool depth matters to traders

Depth — the size of the reserves — determines how much a trade moves the price. Deep pools absorb large trades with little price impact; shallow pools move sharply even on modest trades. When an interface shows a price-impact warning, it is really reporting on the depth of the pool your trade would use. Aggregators route trades through the deepest available pools, or split them across several pools, precisely to keep impact low.

## Risks to keep in mind

Liquidity pools are smart contracts, so contract risk applies: a bug or exploit can put pooled funds at risk. Providers also face impermanent loss when prices diverge, and fee income may or may not offset it. Neither trading nor providing liquidity guarantees any return; both are decisions to make with a clear view of the mechanics.

## Key takeaways

- A liquidity pool is a contract holding two token reserves; the reserve ratio sets the price.
- The constant-product rule (X × Y = k) makes prices adjust automatically with every trade.
- Providers deposit both tokens, receive LP tokens, and earn a share of trading fees.
- Pool depth controls price impact: deeper pools mean prices closer to the quoted rate.
- Providing liquidity carries impermanent-loss and smart-contract risk; fee income is variable, never guaranteed.
