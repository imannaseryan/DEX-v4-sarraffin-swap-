---
title: Wallet Safety & Seed Phrases — The 12 Words That Own Everything
description: Your crypto lives on the blockchain; your wallet holds the keys. How seed phrases work, where they belong, and the five rules that prevent most wallet losses.
slug: learn/wallet-safety-seed-phrases
type: article
lang: en
category: Crypto Education
translation: fa/learn/wallet-safety-seed-phrases
date: 2026-12-16
og_image: /assets/og/wallet-safety-seed-phrases.jpg

---
Your crypto is not inside your wallet. Coins never leave the blockchain — every balance is a record replicated across thousands of computers. Your wallet holds **keys**: cryptographic proof that those coins are yours and the only means of moving them. Understand that one sentence and most wallet safety becomes obvious.

## What a seed phrase actually is

A seed phrase (also called a recovery phrase or mnemonic) is a list of 12 or 24 ordinary words that encodes your wallet's master key. The word list and encoding were standardized as BIP39 in 2013, which is why a phrase created in one wallet can restore the same accounts in another compatible wallet. From that one master key, the wallet derives every address and private key you use.

That design has a brutal consequence: **whoever holds the phrase holds everything.** There is no password reset, no support desk, no court order that reverses a transfer signed with your keys. Lose your phone and you restore in minutes. Lose the phrase and the coins are visible on-chain forever — and unreachable forever.

## Where the phrase belongs

Offline. On paper, or better, stamped or engraved in steel that survives fire and water. Stored somewhere private, ideally in two separate locations so one accident cannot erase your only copy.

It does not belong in a photo, a screenshot, a cloud note, an email draft, a password manager synced to a compromised account, or any website form. Every one of those has drained real wallets. A photo of your phrase is a copy of your master key sitting in a gallery that syncs to servers you do not control.

> No legitimate wallet, exchange, support agent or Sarraff page will ever ask for your seed phrase. The moment any person or page asks, you are talking to a scammer — regardless of the logo, the follower count or how urgent the story sounds.

## Hot wallets, cold wallets, and the pocket rule

A **hot wallet** lives on an internet-connected device: a phone app or browser extension. It is convenient and exposed — malware, malicious websites and clipboard hijackers all operate in that environment. A **cold wallet** keeps keys offline, typically a hardware device that signs transactions internally so the phrase never touches a connected computer.

Use the pocket rule: a hot wallet is cash in your pocket — spending money you can afford to lose to a mistake. Savings belong in cold storage. Most catastrophic losses share the same shape: life savings sitting in a hot wallet that one bad signature emptied. Our [glossary](/glossary/) defines both terms precisely if you want the short version.

## The five rules

1. **Seed phrase offline only.** Paper or steel, never digital. Write it by hand; check every word against the screen before confirming.
2. **Nobody legitimate asks for it.** Not support, not "validation", not airdrop claims. A request for the phrase ends the conversation.
3. **Verify addresses character by character.** Clipboard malware silently swaps copied addresses. Compare the first and last six characters at minimum; full comparison for large amounts.
4. **Test transactions first.** New address, new network or new platform: send a small amount, confirm arrival, then send the rest.
5. **Savings go cold.** Move meaningful holdings to a hardware wallet and keep the hot wallet balance deliberately small.

## The silent risks beyond the phrase

Three attack paths deserve their own attention. **Phishing sites** clone real wallet and exchange pages and harvest phrases or signatures — bookmark official sites and navigate from bookmarks, not ads or DMs. **Malicious approvals** let contracts spend your tokens later, silently; approvals deserve their own guide, and we wrote one: [Token approvals: the silent drain](/learn/token-approvals-silent-drain/). **Fake support** accounts appear under every project post offering help via DM; real support never moves the conversation to a private chat to ask for keys or payments.

## If you think you are compromised

Act in this order: create a brand-new wallet on a clean device, write its phrase offline, then move assets from the compromised wallet to the new one — starting with the most valuable, and remembering you need the network's native coin for gas. Revoke approvals from the old wallet afterward, and never reuse its phrase. Speed matters more than completeness; a partial rescue beats a perfect plan executed too late.

## Sources and further reading

BIP39 mnemonic standard (2013) defines the word lists and derivation used by modern wallets. Hardware-wallet makers such as Ledger and Trezor publish setup and recovery guides that match the offline-storage advice above (vendor documentation, accessed 2026-12-16). Next: [What is a DEX?](/learn/what-is-a-dex/) explains where trading happens once your keys are safe, and [Spotting scams & rug pulls](/learn/spotting-scams-rug-pulls/) covers the fraud patterns that target new holders.

**Key terms:** [Seed Phrase](/glossary/#term-seed-phrase) · [Private Key](/glossary/#term-private-key).
