---
title: "How token swaps work"
description: "What actually happens when you swap one token for another on a decentralized exchange: quotes, liquidity pools, approvals and settlement, step by step."
date: 2026-12-16
tags: [swaps, basics]
keywords: [token swap, dex swap, how swaps work, automated market maker, swap quote]
lang: en
---

A token swap is an exchange of one crypto asset for another at a price set by the market, without an order book and without handing your funds to a company. When you swap on a decentralized exchange (DEX), you are trading against a smart contract, not against another person who happens to be online at the same moment. Understanding the steps helps you read a swap screen with confidence.

## You trade against a pool, not a person

Most DEX swaps use an automated market maker (AMM). Liquidity providers deposit pairs of tokens into a pool contract — for example, a pool holding both KRNT and WBNB. The pool quotes prices from the ratio of the two reserves. When you swap, you add one token to the pool and take the other out, and the ratio — and therefore the price — shifts slightly. There is no matching engine and no counterparty order waiting for you; the pool is always ready to trade, at the price its reserves imply.

## Step by step: what happens when you press swap

1. **Quote.** The interface asks one or more liquidity sources for a price: how much of token B you would receive for your amount of token A, after pool fees. Aggregators compare several pools and routes and show the best result.
2. **Approval (first time only).** For ERC-20-style tokens, your wallet first signs an approval that lets the swap contract move a specified amount of your token. Approvals are separate transactions and cost network fees.
3. **Swap transaction.** You sign the swap itself. The contract pulls your token A, runs the trade through the chosen pool or route, and sends token B back to your wallet — all inside one transaction.
4. **Settlement.** Once the transaction is confirmed on-chain, the exchange is final. There is no pending period and no one who can reverse it.

## Why the received amount is an estimate

The number shown before you confirm is calculated from pool reserves at quote time. Between the quote and your transaction being included in a block, other trades may move the price. That is why swap interfaces show a "minimum received" figure based on your slippage tolerance: if the price moves beyond that limit, the transaction reverts instead of executing at a worse price. Your funds stay in your wallet in that case, although the network fee for the failed transaction is still spent.

## The costs involved

A swap can involve up to three distinct costs. The **network fee** (gas) pays validators to process your transaction and depends on how busy the chain is. The **pool fee** is a small percentage taken by the liquidity pool and shared with its providers; it is already reflected in the quoted output. Some interfaces also charge an **integrator fee** for the service of routing and presenting the trade — a transparent interface discloses it on the quote. On Sarraff, for example, the integrator fee is 0.25% on standard pairs and 0% on KRNT pairs, and it is shown before you confirm.

## Key takeaways

- A swap trades against a liquidity pool through a smart contract; your assets never sit with a custodian.
- The flow is quote → (approval) → swap → on-chain settlement, all signed from your own wallet.
- The received amount is an estimate until the transaction confirms; the minimum-received figure protects you from worse execution.
- Know the three possible costs — network fee, pool fee and any integrator fee — and check that each is disclosed before you sign.
