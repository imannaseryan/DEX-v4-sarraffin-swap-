---
title: What Is a Stablecoin? Pegs, Reserves and Real Risks
description: Stablecoins aim to track the US dollar, but designs differ — fiat-reserved, crypto-collateralized and algorithmic. How each peg works and how each can fail.
slug: learn/what-is-a-stablecoin
type: article
lang: en
category: Crypto Education
date: 2026-12-16
og_image: /assets/og/what-is-a-stablecoin.jpg

---
A stablecoin is a token designed to hold a steady value against a reference asset, almost always the US dollar. It is the crypto market's unit of account: most trading pairs, DeFi lending markets and [daily price tables](/prices/) are denominated in stablecoins. But "stable" describes a design goal maintained by a mechanism — and mechanisms differ in how they can break. Understanding which kind you hold is basic market literacy.

## Why stablecoins exist

Crypto prices swing violently; commerce and trading need a calm measuring stick. Stablecoins provide dollar-denominated value that moves on blockchains: settle in minutes, trade around the clock, and park value between trades without leaving the crypto system for a bank transfer. That utility is why dollar stablecoins dominate trading volume across centralized and decentralized venues alike.

## Design 1: fiat-reserved (centralized)

The issuer holds reserves — bank deposits, Treasury bills and similar assets — and issues one token per dollar of reserves, redeemable with the issuer. USDT (Tether) and USDC (Circle) are the largest examples. The peg holds because arbitrageurs can redeem at par when the market price drifts.

The risks are institutional: reserve quality and transparency, banking access, regulatory action, and the issuer's power to freeze specific addresses. A fiat-reserved stablecoin is a claim on a company; evaluate the company. Published reserve attestations and their frequency are the minimum homework, and "backed" claims without current attestations should be treated as marketing.

## Design 2: crypto-collateralized

These stablecoins are minted against crypto collateral locked in smart contracts, typically over-collateralized — for example, $150 of collateral backing $100 of stablecoin — so price falls trigger liquidations before the peg breaks. DAI (now evolving within the Sky ecosystem) is the long-running example.

The risks are market-mechanical: collateral crashes faster than liquidations can process, oracle failures misprice collateral, and governance mistakes change parameters badly. The system is transparent — collateral is visible on-chain — but transparency is not the same as safety; it means you can watch the risk in real time.

## Design 3: algorithmic

Algorithmic designs try to hold the peg through supply incentives alone: mint more when above peg, burn or reward holding when below, without full collateral. History's verdict is harsh. The TerraUSD (UST) collapse in May 2022 destroyed tens of billions of dollars in days when confidence broke and the stabilizing mechanism amplified the fall instead of absorbing it. Pure algorithmic pegs have repeatedly failed under stress; treat any revival of the model with corresponding skepticism.

## Depegs: small, large and permanent

A **depeg** is any deviation from the target price. Small, brief deviations are normal market noise and arbitrage usually closes them. Large deviations signal stress: reserve doubts, banking problems or collateral spirals. The March 2023 USDC episode — a brief fall to roughly $0.88 after a reserve bank failure, followed by recovery — showed both that even major stablecoins can wobble and that reserve composition decides whether they recover.

Practical rules follow. Diversify stablecoin exposure across issuers for meaningful balances. Do not treat any stablecoin as a bank deposit: it carries issuer, contract and market risk, and in most jurisdictions no deposit insurance. And remember that holding a stablecoin on an exchange adds the exchange's custody risk on top of the coin's own.

## Stablecoins in your daily reading

In Sarraff's [price snapshots](/prices/), stablecoins appear in the top 10 by market cap — their presence measures how much dollar value sits inside crypto, ready to trade. Rising stablecoin supply often accompanies growing market participation; it is context, not a signal. The [glossary](/glossary/) defines peg, depeg and collateral terms precisely if any wording here was new.

## Sources and further reading

Design categories and the UST collapse are documented in post-mortems and research published after May 2022; the March 2023 USDC depeg and recovery are covered in issuer statements and contemporaneous reporting (accessed 2026-12-16). Reserve claims should always be checked against the issuer's latest attestation rather than secondary summaries. Next: [Reading the market without gambling](/learn/reading-the-market-without-gambling/) puts stablecoin supply alongside breadth and dominance as a context check.

**Key terms:** [Stablecoin](/glossary/#term-stablecoin) · [Liquidity](/glossary/#term-liquidity). **Keep reading:** [A Stablecoin Is Not a Bank Deposit — the FDIC Rule, Explained](/learn/stablecoin-not-a-bank-deposit/).

**Keep reading:** [Spotting Scams & Rug Pulls](/learn/spotting-scams-rug-pulls/).
