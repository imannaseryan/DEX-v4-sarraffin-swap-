---
title: Token Approvals — The Silent Drain in Your Wallet
description: A token approval lets a contract spend your tokens later, without asking again. How approvals work, how they get abused, and the revocation routine that keeps wallets safe.
slug: learn/token-approvals-silent-drain
type: article
lang: en
category: Crypto Education
date: 2026-12-16
og_image: /assets/og/token-approvals-silent-drain.jpg

---
The most dangerous transaction in crypto does not move any money. A **token approval** grants a smart contract permission to spend a token from your wallet — now or at any future moment, without asking again. Approvals are a normal, necessary part of using DEXs. They are also the mechanism behind a large share of silent wallet drains, because a permission granted in one careless click keeps working long after you forget it.

## How approvals work

ERC-20-style tokens (and their equivalents on other chains) separate *holding* from *spending permission*. When you trade on a DEX, the router contract needs to pull your input token, so your wallet first signs an `approve` transaction naming the spender contract and an amount. Many interfaces default that amount to **unlimited** — effectively infinite — to save you future approval fees.

From then on, the spender can transfer up to the approved amount whenever its code decides to. For a legitimate router, that means executing your swaps. For a malicious or later-compromised contract, it means emptying that token balance at 3 a.m. while you sleep. Your wallet will show no prompt, because you already said yes.

## How approvals get abused

Three paths account for most losses. **Phishing approvals:** a fake site imitating a DEX, airdrop or "wallet validator" presents an approval as a harmless connection step; the spender is the attacker's contract. **Permit signatures:** some tokens support gasless approvals by signature (EIP-2612 permits), so the drain begins with an innocent-looking "sign to verify" message that costs no gas and leaves no approval transaction to notice. **Compromised legitimate contracts:** a protocol you approved months ago is exploited or its keys are stolen, and every standing approval becomes a withdrawal right for the attacker.

Notice what all three share: the victim's seed phrase was never stolen. The wallet was not "hacked". A permission did exactly what permissions do. That is why approval hygiene is a separate discipline from seed-phrase safety — you need both, which is why [Wallet safety & seed phrases](/learn/wallet-safety-seed-phrases/) and this guide are companions.

## The approval routine

1. **Approve exact amounts.** Where the interface offers an amount field, set the amount you intend to trade, not unlimited. The extra approval transaction next time is cheaper than a drain.
2. **Read the spender.** Before signing, confirm the spender contract is the real router or protocol contract from official documentation — not a lookalike presented by a site you reached through an ad or DM.
3. **Treat signatures as transactions.** A signature request that mentions spending, permits or allowances deserves the same scrutiny as a transfer. If you cannot explain what a signature authorizes, reject it.
4. **Revoke on a schedule.** Monthly, review your wallet's approvals on a block explorer's token-approval checker (BscScan and Etherscan both provide one) and revoke everything you no longer actively use. Revoking costs a small gas fee per approval; batch your revocations when gas is cheap.
5. **Segment wallets.** Keep trading approvals on a hot wallet with limited funds; keep savings in a cold wallet that approves nothing. Segmentation turns a drain from catastrophic into annoying.

## Signs you may already be exposed

Unexplained token movements you did not initiate, approvals to contracts you do not recognize, or a token balance that fell without a trade you remember. If you see any of these: move remaining assets to a fresh wallet first (you will need the chain's native coin for gas), then revoke approvals from the old wallet, then investigate. Rescue before diagnosis, always.

## A note on legitimate approvals

None of this means avoiding DEXs. Every swap on the [Sarraff swap page](/swap/) begins with the same approval mechanic described here, and used deliberately it is safe: known spender, exact amount, periodic revocation. The danger is not the mechanism; it is the unlimited, forgotten permission. Make approvals small, known and temporary, and the silent drain loses its silence — and its access.

## Sources and further reading

Approval and permit mechanics follow the ERC-20 standard and EIP-2612 (permit extension); explorer approval checkers are documented by Etherscan and BscScan (accessed 2026-12-16). Continue with [Spotting scams & rug pulls](/learn/spotting-scams-rug-pulls/) for the frauds that deliver malicious approvals, and the [glossary](/glossary/) for precise definitions of allowance, spender and revocation.

**Key terms:** [Approval (Token Allowance)](/glossary/#term-approval-(token-allowance)) · [Smart Contract](/glossary/#term-smart-contract). **Keep reading:** [Self-Custody Checklist After the 2026 Hacks — Ledger, Bamboo and Hylo](/learn/self-custody-checklist-2026-hacks/).
