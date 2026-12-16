---
title: Self-Custody Checklist After the 2026 Hacks — Ledger, Bamboo and Hylo
description: One December 2026 weekend produced three custody failures: a signing flaw, an insolvent app and a stale-price exploit. The checklist each one teaches, in the order to run it.
slug: learn/self-custody-checklist-2026-hacks
type: article
lang: en
category: Crypto Education
date: 2026-12-16
og_image: /assets/og/self-custody-checklist-2026-hacks.jpg

---
Between 11 and 13 December 2026, three unrelated custody failures landed in one weekend. A hardware-wallet signing flaw put Taproot Bitcoin at risk. An Australian savings app froze 10,579 customers as unsecured creditors. A Solana protocol lost about $5.2 million in twelve seconds to a stale price its own audit had flagged. Three failure modes, one lesson: your coins can stop being yours by contract, by code, or by price. This checklist is what each failure teaches, in the order to run it.

## Lesson 1 — custody by code: the Ledger Taproot flaw

Ledger confirmed on 11 December that its Bitcoin app versions older than 2.6.0 (released 12 November) generated signature randomness that did not follow the BIP-340 recommended construction. Anyone who had **sent** Bitcoin from a Taproot (bc1p) address with an older app was told to treat the whole Taproot account as potentially at risk and move funds the same day: update first, then move — ideally to a new seed generated on the updated device; at minimum to a different account type. The next address in the same Taproot account was explicitly not enough. Recovery phrases, receive-only accounts and bc1q/3/1 addresses were not affected. Galaxy Research estimated about 52,000 addresses met the exposure profile (a ceiling, not a customer count), with 22 addresses holding roughly 1.1 BTC emptied in a matching pattern. The flaw was later traced to a shared SDK component, and seven more apps were fixed the same evening.

**Checklist:**
1. Update wallet firmware and apps before signing anything significant — signing-time version is what matters.
2. After any vendor security notice, follow the vendor's exact scope: who is affected, who is not, and what "move" means. Ledger's guidance was precise; imitations were not.
3. Treat every unsolicited "support" DM during an incident as a scam. Ledger stated it will never call, DM or ask for a recovery phrase. That sentence is the whole test.

## Lesson 2 — custody by contract: the Bamboo freeze

Bamboo, an Australian round-up investing app, entered voluntary administration on 11 December. Withdrawals froze for about 10,579 customers (roughly A$28.3 million). The decisive detail was in the terms: legal title to the assets stayed with the company, so customers ranked as **unsecured creditors** — recovery undetermined. The app's interface said "your crypto"; the contract said otherwise.

**Checklist:**
1. For any platform holding your assets, find the title clause: do the terms say the assets are yours, held in custody for you — or the company's?
2. Keep only working balances on platforms. Long-term holdings belong in [self-custody](/glossary/#term-custody) you control.
3. Know your exit before you need it: withdrawal limits, processing times, and what happens in insolvency are terms-of-service facts, readable today.

## Lesson 3 — custody by stale price: the Hylo exploit

Hylo, a Solana protocol, lost 9.86 million hyUSD from its Earn Pool in eleven flash-loan transactions over twelve seconds on 11 December (attacker net about $5.19 million). The mechanism was a roughly 13% gap between a live price and a stored price updated about every two days — the exact weakness its July audit had flagged. An audit that is ignored is decoration.

**Checklist:**
1. Before depositing into any yield product, ask how its prices update: oracle source, update frequency, and what happens when the market moves faster than the feed.
2. Read audit summaries for *unresolved* findings, not just the existence of an audit.
3. Size positions so a 12-second exploit is a lesson, not a catastrophe. Our [first safe trade guide](/learn/your-first-safe-trade/) covers position sizing basics.

## The standing routine

Run these monthly, whatever the headlines:

- **Firmware and apps current** on every signing device ([hardware wallet](/glossary/#term-hardware-wallet) hygiene).
- **Approvals audit:** revoke stale token allowances — the [token approvals guide](/learn/token-approvals-silent-drain/) shows how silent drains work, and the [glossary entry on approvals](/glossary/#term-approval-(token-allowance)) explains the mechanism.
- **Seed backup verified:** written down, offline, in two locations, never photographed or typed into a website. The [seed phrase guide](/learn/wallet-safety-seed-phrases/) is the reference.
- **Test transaction** before any large move: small amount first, confirm arrival, then the rest.
- **Address hygiene:** fresh addresses, modern formats — the same habits the [quantum article](/learn/quantum-computers-and-your-wallet/) recommends for a different threat.

## FAQ

### My hardware wallet is a Ledger. Am I affected by the Taproot flaw?
Only if you sent Bitcoin from a Taproot (bc1p) address using a Bitcoin app older than 2.6.0. Receive-only Taproot accounts, bc1q/3/1 addresses and recovery phrases were not affected. If you are in scope: update, then move to a new seed on the updated device.

### Is keeping crypto on an app or exchange ever acceptable?
For small working balances, many people accept the trade-off knowingly. The Bamboo lesson is to know the contract: if the terms keep legal title with the company, you are an unsecured creditor in a failure. Size accordingly.

### The protocol I use was audited. Am I safe?
An audit is a snapshot, not a guarantee — Hylo's July audit had flagged the exact weakness exploited in December. Check whether findings were resolved, how prices update, and whether the team publishes incident responses.

Education, not financial advice. Incident facts as reported 11–13 December 2026 (Ledger, Galaxy Research, FTI Consulting statements, The Block). During any incident, trust only the vendor's official channels — impersonators move faster than patches.
