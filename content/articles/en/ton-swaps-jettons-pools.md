---
title: How TON swaps work — jettons, pools and price impact
description: TON tokens are jettons with a master contract and per-wallet contracts. How jetton swaps work on STON.fi-style AMMs, how price impact punishes thin pools, and how to verify a jetton master — with the KRNT jetton as a worked example.
slug: learn/ton-swaps-jettons-pools
type: article
lang: en
category: FinTech & Innovation
date: 2026-12-16
og_image: /assets/og/ton-swaps-jettons-pools.jpg

---
Swapping on TON feels like swapping anywhere else — connect, quote, confirm — but the machinery underneath differs in one way that matters for safety: a TON token is not one contract. It is a **jetton master** plus a separate **jetton wallet contract for every holder**. Understanding that split lets you verify the real token, read a pool honestly, and see why a $1 pool cannot absorb a $50 trade.

## Jetton master vs jetton wallet

TON's token standard (TEP-74) splits a token into two contract types:

- The **jetton master** is the token's identity: it holds total supply, metadata (name, symbol, decimals, image) and the minting rules. There is exactly one master per token, and its address is the only trustworthy identity — names and logos can be copied in minutes.
- A **jetton wallet** is a small contract that holds one owner's balance of that token. Your TON wallet does not "contain" jettons; it controls jetton wallet contracts that do. When you send a jetton, your jetton wallet messages the recipient's jetton wallet; the master is only involved for minting and burning.

Two practical consequences follow. First, **verify the master, not the name**: a fake token can reuse a real name and logo, but it cannot reuse the real master address. Second, your first interaction with a jetton deploys your jetton wallet contract, which is why first transfers on TON sometimes carry a small extra fee — that is deployment, not a scam, as long as the master is the one you verified.

## How a TON swap executes

TON DEXes such as STON.fi run the same automated market maker (AMM) model explained in [What is a DEX?](/learn/what-is-a-dex/): liquidity pools hold reserves of two assets — typically TON (now also quoted as GRAM in some interfaces) and a jetton — and a formula prices your trade from the pool's ratio. A swap is a chain of messages: your wallet instructs your jetton wallet (or sends TON), the pool contract applies the formula and its fee, and the output lands in your jetton wallet for the other asset. If any leg fails, the chain of messages bounces and funds return — TON's asynchronous design makes partial execution visible in the transaction trace, which you can inspect on Tonviewer.

## Price impact: the number thin pools hide

AMM pricing means your own trade moves the price. **Price impact** is how much worse your average execution is than the pool's quoted price, and it grows with your trade size relative to the pool. In a deep pool a $100 trade might move the price by a fraction of a percent. In a pool holding about $1 of total liquidity, a $10 trade is not a trade at all — it is a donation to the formula, because the pool simply does not hold enough of the other side to pay you near the quoted price.

This is where the worked example matters. KRNT exists on TON as a jetton, minted in November 2026 for Telegram surfaces, with jetton master `EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-` ([explorer](https://tonviewer.com/EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-)). Its STON.fi pool against GRAM is live but minimal: roughly 39.99 KRNT and 1.00 GRAM pooled, about $1 of liquidity and zero trades as of 2026-12-16 ([pool on Tonviewer](https://tonviewer.com/EQDjr9Mw58WBe8-aiSvNzvpgLWvUt92xW2gF_512YQZS-6JI), [DexScreener](https://dexscreener.com/ton/eqdjr9mw58wbe8-aisvnzvpglwvut92xw2gf_512yqzs-6ji)). That pool is a price-setting placeholder, not a market: quoting a "price" from it is arithmetically possible and economically meaningless, and any swap of meaningful size would suffer extreme price impact. The canonical KRNT remains the BEP-20 contract on BNB Chain; the full fact sheet lives on the [KARNET token page](https://www.krnt.in/token/) and the TON rationale in [KRNT on TON](https://www.krnt.in/insights/krnt-on-ton/).

## DEX risk is real: the December 2026 STON.fi exploit

In December 2026 STON.fi disclosed an exploit draining seven small pools of roughly 20,000 GRAM; they reopened December 15–16 with treasury-funded replacements, and the KRNT pool was not drained. The lesson: pool contracts are only as safe as their code and keys, small pools are softer targets, and "the DEX will make it whole" is a hope, not a guarantee — replacements were a treasury decision, not a law of nature. Before trading size on any DEX, read its exploit history, check whether pools are locked or upgradeable, and size positions so a pool failure is survivable. Our [scam and rug-pull guide](/learn/spotting-scams-rug-pulls/) covers the exit-scam side of this risk family.

## Verify a jetton before you swap: the checklist

1. **Master address from an official source.** Copy it from the project's own site — for KRNT, [krnt.in](https://www.krnt.in) — never from a comment, ad or direct message.
2. **Metadata match.** On Tonviewer, confirm the master's name, symbol and decimals match the official listing, and that the master address matches character for character.
3. **Pool depth.** Open the pool page: how much of each side is pooled, and what is the 24-hour volume? If your trade is a large fraction of the pool, price impact will eat it — walk away or trade dust-sized tests only.
4. **Recent trades by others.** A pool with zero trades has no market price, only a formula output. Treat quoted prices from empty pools as placeholders.
5. **Test small, verify the trace.** Swap a trivial amount first and confirm on Tonviewer that the output jetton arrived in your jetton wallet before trading anything meaningful.

## Where this fits

TON is where Telegram-native crypto lives — the natural home for KARNET's Telegram-facing side, which is why KRNT has a jetton at all. Sarraff's [swap page](/swap/) covers the general DEX sequence; this guide is the TON layer. Education, not financial advice: nothing here recommends buying KRNT or any jetton, and the minimal pool above is a reason for caution, not excitement.

## Sources and further reading

Jetton mechanics follow TEP-74; pool figures and the exploit timeline were checked live on 2026-12-16 against Tonviewer, DexScreener and STON.fi disclosures. Continue with [What is a DEX?](/learn/what-is-a-dex/) and the [60-second token check](/learn/60-second-token-check/).

**Key terms:** [Jetton](/glossary/#term-jetton) · [Liquidity Pool](/glossary/#term-liquidity-pool).
