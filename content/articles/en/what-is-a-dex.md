---
title: What Is a DEX? Decentralized Exchanges Explained Simply
description: A DEX lets you swap tokens directly from your own wallet using smart contracts and liquidity pools — no account, no deposit, no custodian. How it works and what it costs you.
slug: learn/what-is-a-dex
type: article
lang: en
category: Crypto Education
translation: fa/learn/what-is-a-dex
date: 2026-12-16
og_image: /assets/og/what-is-a-dex.jpg

---
A decentralized exchange (DEX) is a trading venue built from smart contracts instead of a company. You swap tokens directly from your own wallet, against pools of liquidity supplied by other users, and your coins are never deposited into anyone else's account. No sign-up, no custody, no middleman holding your funds between trades.

## The contrast that matters: custody

On a centralized exchange (CEX), you transfer coins into the platform's wallets and trade entries in its internal database. That is convenient — fast matching, familiar interfaces, customer support — but your balance is a claim on a company. If the company freezes withdrawals, is hacked or fails, your claim is part of the wreckage. The history of crypto contains enough exchange collapses to make this concrete rather than theoretical.

On a DEX, the swap is a single blockchain transaction: your wallet sends token A to a pool contract and receives token B back, atomically. Before the transaction you hold A; after it you hold B; at no point does a company hold either. The trade-off is equally real: there is no support desk to reverse your mistake, no password reset, and no one to blame for a wrong address. Custody and responsibility arrive together.

## How the price is set: liquidity pools and AMMs

Most modern DEXs use an **automated market maker (AMM)**, popularized by Uniswap's v2 design in 2020. Each trading pair has a **liquidity pool**: a contract holding reserves of both tokens. The price is simply the ratio of the reserves. Buying token B removes B from the pool and adds A, so B's price rises as you buy — your own trade moves the price against you, an effect called **price impact**. Deep pools absorb large trades with little impact; thin pools punish them.

Liquidity comes from **liquidity providers (LPs)**, who deposit both tokens and earn a share of trading fees. LPs accept risks in exchange, notably impermanent loss when prices diverge. You do not need to provide liquidity to use a DEX, but understanding that pools are finite explains most DEX surprises: failed trades, worse-than-quoted fills and tokens that are easy to buy but nearly impossible to sell.

## Walking through a swap

1. **Connect your wallet.** This shares your public address only; it grants no spending power.
2. **Choose the pair and amount.** The interface reads the pool and quotes an estimated output.
3. **Approve the token** (first time only, per token and router). An approval lets the router contract spend that token from your wallet. Grant exact amounts where the interface allows, and read [Token approvals: the silent drain](/learn/token-approvals-silent-drain/) before approving anything unlimited.
4. **Review three numbers:** price impact, your slippage tolerance, and the network (gas) fee. Together they decide your real execution price.
5. **Confirm and verify.** After signing, check the transaction on a block explorer: input left your wallet, output arrived, one transaction hash.

Our [swap page](/swap/) walks through the same sequence at the point of trade.

## What a DEX cannot do

A DEX cannot protect you from a scam token — pools can be created for anything, including tokens designed so only the creator can sell. It cannot reverse a confirmed transaction. It cannot guarantee that liquidity will exist when you want to exit; LPs can withdraw. And it cannot give financial advice, which is why Sarraff's education exists separately from its swap interface.

Those limits define the user's job: verify contract addresses from official sources, check liquidity and holder concentration before buying, start with test amounts, and keep approvals tight. The [60-second token check](/learn/60-second-token-check/) compresses that routine into one minute.

## CEX or DEX?

Neither is "better" in the abstract; they allocate trust differently. A CEX concentrates trust in a company's security, solvency and honesty, and repays it with convenience and support. A DEX concentrates trust in audited contract code, pool depth and your own key management, and repays it with custody and permissionless access. Many experienced users keep both: a CEX for fiat on-ramps, a DEX and hardware wallet for holding and trading on-chain. The [glossary](/glossary/) entry on custody frames the decision cleanly.

## Sources and further reading

AMM mechanics follow the constant-product design documented by Uniswap (v2 whitepaper and docs, 2020; accessed 2026-12-16). Custody risk on centralized venues is documented across multiple exchange-failure post-mortems in industry reporting. Next steps: [Wallet safety & seed phrases](/learn/wallet-safety-seed-phrases/) for the keys that make self-custody safe, and [Your first safe trade](/learn/your-first-safe-trade/) for a complete first-trade routine.

**Key terms:** [AMM (Automated Market Maker)](/glossary/#term-amm-(automated-market-maker)) · [Liquidity Pool](/glossary/#term-liquidity-pool).
