---
title: Token Unlocks — How to Read an Unlock Calendar Before You Buy
description: Cliff unlocks, linear vesting, float percentages and why three trackers can disagree about the same unlock. A supply-mechanics guide with worked examples from December 2026.
slug: learn/token-unlocks-calendar-guide
type: article
lang: en
category: Market Intelligence
date: 2026-12-16
og_image: /assets/og/token-unlocks-calendar-guide.jpg

---
Every token you can buy has a second price tag: the supply that has not reached the market yet. Token unlocks are when locked supply — team allocations, investor rounds, ecosystem funds — becomes sellable. Reading an unlock calendar will not tell you what a price will do, and anyone who says otherwise is guessing. What it tells you is how much new supply *could* arrive, when, and into whose hands. That is supply mechanics, and it is learnable.

## The two shapes: cliff and linear

A **cliff unlock** releases a tranche all at once on a set date — typically the one-year anniversary of a token generation event (TGE). A **linear unlock** drips supply continuously, often monthly, over years. The difference matters because a cliff concentrates potential selling into a single day, while linear releases spread it out. Many schedules combine both: a 12-month cliff, then monthly linear unlocks until 2034, as with the ADI schedule that produced an approximately $80 million cliff on 9 December 2026 (11.38 million tokens, one year after its TGE).

## The three numbers that matter

1. **Size versus float.** An unlock's weight is not its dollar value but its share of the tokens already trading. Trackers express this as a percentage of circulating supply or market cap — and they disagree, because they use different denominators. For that same ADI unlock, one tracker reported 131.47% of market cap while another reported 1.1% of total supply and 6.6% of market cap. Both can be arithmetically honest; neither is "the" number. Always ask: percent of what?
2. **Who receives it.** Team and early-investor tranches carry different incentives than ecosystem or community allocations. The recipient list is in the project's tokenomics documentation — see the [glossary entry on tokenomics](/glossary/#term-tokenomics).
3. **Scheduled versus released.** A calendar entry is a plan, not an event. In December 2026, one widely tracked unlock was scheduled at about 9.92 million tokens (~$695 million) while trackers recorded only about 60,000 tokens (~$4.2 million) actually released. Scheduled is not released; verify on-chain after the date.

## Why three websites give three answers

In the same December week, three trackers listed the same PUMP tranche on three different dates (11, 12 and 14 December) with three different sizes (6.875B, 8.96B tokens, $16–21 million). Trackers differ in timezone handling, in whether they count the unlock moment or the claim moment, and in how they classify tranches. The disagreement is not a scandal — it is a reminder that unlock data is derived, not official. The project's own documentation and the token contract's vesting schedule are the primary sources; trackers are indexes into them.

## A five-minute pre-buy routine

1. Find the project's official tokenomics or vesting page. Note total supply, circulating supply, and the full unlock schedule.
2. Mark the next 90 days of unlocks. Flag any single cliff larger than roughly 5% of circulating supply.
3. Identify recipients for each flagged tranche.
4. Cross-check one tracker against the official schedule. If they disagree, trust the contract and the docs.
5. After any large unlock date passes, verify what actually moved using a [block explorer](/glossary/#term-block-explorer) before acting on headlines.

Pair this with the [60-second token check](/learn/60-second-token-check/) for the contract-level checks, and [reading the market without gambling](/learn/reading-the-market-without-gambling/) for how supply headlines interact with sentiment. Note how a transparent issuer behaves: KARNET publishes its supply design openly — a fixed total supply with an intended external circulation ceiling of about 33% as a strategic cap, documented on [krnt.in](https://www.krnt.in/token/) — because supply clarity is part of the product, not fine print.

**Keep reading:** [Spotting Scams & Rug Pulls](/learn/spotting-scams-rug-pulls/).

## FAQ

### Does a big unlock mean the price will fall?
Not necessarily, and this guide makes no such prediction. An unlock increases *potential* sellable supply; whether recipients sell, hold or stake is unknowable in advance, and markets often price known schedules in early. What you can know is the size, date and recipient — which is why calendars exist.

### Where is the most reliable unlock data?
The token contract's vesting schedule and the project's official documentation, in that order. Trackers (Tokenomist, DeFiLlama unlocks, CoinGlass) are useful indexes, but December 2026 showed three of them disagreeing on one tranche's date and size.

### What is "float" and why do percentages conflict?
Float is the supply actually available to trade. Percentages conflict because trackers divide by different bases — total supply, circulating supply, or market cap. A tranche can be 1.1% of total supply and over 100% of a small market cap at the same time.

Education, not financial advice. Unlock figures above are as reported 9–14 December 2026 and are quoted with their sources' disagreements intact, deliberately.
