---
title: "How Crypto Theft Actually Happens"
description: "Chainalysis counted over $10 billion stolen in 2026. The math behind Bitcoin and Ethereum was not broken — people, keys, services and code were attacked. Here is how, and what to do about it."
date: 2026-12-18
tags: [security, risk]
keywords: [crypto theft, Chainalysis, phishing, wallet security, private key safety]
lang: en
---

Headlines about crypto theft often sound as if the mathematics failed — as if someone "hacked Bitcoin". The 2026 numbers say otherwise: the cryptography behind Bitcoin and Ethereum signatures held, while people, keys, services and code failed. Each failure needs a different defence.

## What the 2026 numbers show

Chainalysis's 2027 Crypto Crime Report (17 December 2026) counted **over $10 billion stolen from January to early December 2026** — more than double 2025's $4.34 billion. TRM Labs, counting in parallel, put it at roughly $9 billion. Chainalysis notes $10 billion likely understates the total, excluding unreported thefts and crypto ransoms.

**More than 350 attacks hit crypto services** — roughly three times the 2025 count — and service hacks were about $9 billion, or **88% of losses**. Personal wallet compromises totalled just over $1.3 billion (~12%), a lower-bound estimate: many individual thefts are never reported countably.

Chainalysis assesses that **suspected North Korea-linked attackers** were behind about $8 billion across 41 attacks — roughly 86% of value, only ~11% of incidents. "Suspected" is the right word: attribution is an assessment, and North Korea denies involvement. Practically, a few capable groups now hunt crypto at industrial scale, increasingly targeting high-value wallets.

## Three different kinds of theft

Calling every loss a "hack" hides what you can control. Separate three threat types:

1. **Service hacks — custody risk.** Funds left with an exchange depend on that company's security and internal controls; the 88% above is mostly this. Your defence: choose where, and how much, you keep in custody.
2. **Personal wallet compromise — habit risk.** A stolen private key or seed phrase, a phishing signature, or malware. The ~$1.3 billion in personal losses came mainly through exactly those routes. Your defence: your habits.
3. **Code exploits — exposure risk.** A contract, bridge or firmware bug drains funds without your key. Such exploits spiked after major open-weight AI releases — AI lowered the skill barrier for finding bugs and made phishing more convincing; by September 2026, over four compromises a week. Your defence: limit what any contract can reach — approvals, balances, exposure.

## The biggest cases were not broken math

In **October 2026, Binance lost roughly $6.3–6.4 billion — about 65% of the year's losses**. Entry reportedly came via a fake job offer: an employee was persuaded to download malware. Social engineering, not failed signatures — no equation was solved; a person was manipulated, a machine compromised.

Drift Protocol (~**$285 million**) shows the slower version: six months posing as a trading firm, building trust before striking. Patience is not a software bug; convincing people is often easier than defeating well-tested cryptography.

For a DEX user: trading from your own wallet removes custody risk but leaves the other two categories entirely yours — a swap signed on a fake site loses money just as finally. [Slippage and price impact](/articles/slippage-and-price-impact/) covers the trading side of that care; [wallet safety basics](/articles/wallet-safety-basics/) covers the security side.

## When cryptography itself needs a warning

Real cryptographic weaknesses exist — specific, named and narrow. The Ethereum Foundation has advised treating **BN254**, a pairing curve used by some privacy tools, as insecure; Tornado Cash users were advised to withdraw within days.

Notice what that warning does *not* say: ordinary Ethereum wallets and the base layer are unaffected. An honest warning names the component, states the scope, gives a concrete action. "Crypto is broken" headlines do none of the three.

## A practical checklist

You cannot control whether a large exchange is attacked, but you can control how much one failure costs you:

1. **Verify the app, the link and the person.** Use trusted bookmarks, check domains letter by letter, and treat unsolicited messages — fake job offers, fake support, "urgent move" warnings — as hostile until proven otherwise.
2. **Never share your seed phrase.** No legitimate support team, employer or verification process asks for it. Anyone who does is running a theft.
3. **Use a hardware wallet for long-term holdings.** Keys that never touch an internet-connected device cannot be phished off it.
4. **Review token approvals.** Approve only what you intend to trade; revoke approvals you no longer use.
5. **Keep hot-wallet balances small for DEX use.** Trade from a wallet holding only what you actively use, so one bad signature cannot reach your savings.
6. **Use official links only.** Search ads and copied social posts are common phishing routes.

## Key takeaways

- Chainalysis counted over $10 billion stolen in 2026 (more than double 2025's $4.34 billion): service hacks about 88% of losses, personal wallet compromises just over $1.3 billion — a lower-bound estimate.
- Suspected North Korea-linked attackers account for about $8 billion across 41 attacks; attribution is an assessment, and capable groups increasingly target high-value wallets.
- The largest losses — Binance (~$6.3–6.4 billion via a fake job offer and malware) and Drift (~$285 million after six months posing as a trading firm) — were social engineering, not broken cryptography.
- Separate custody risk, habit risk and exposure risk; each has a different defence.
- Real warnings like BN254/Tornado Cash are specific and narrow — ordinary wallets and Ethereum's base layer were not affected.

This article is education, not financial advice. New to trading from your own wallet? Start with [how token swaps work](/articles/how-token-swaps-work/) so the signing steps — quote, approval, swap — feel familiar before real money is involved.
