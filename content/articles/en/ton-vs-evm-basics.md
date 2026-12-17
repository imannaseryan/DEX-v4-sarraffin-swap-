---
title: "TON vs EVM: the basics"
description: "How the TON blockchain differs from EVM chains like Ethereum and BNB Chain: accounts, addresses, wallets, fees and what it means for swaps."
date: 2026-12-11
tags: [ton, evm, basics]
keywords: [ton vs evm, ton blockchain, evm chains, jettons, erc-20, wallet addresses]
lang: en
---

If you swap across networks, you will meet two families of blockchains: EVM chains (Ethereum, BNB Chain, Polygon, Arbitrum and others) and TON. They both run smart contracts and support tokens and DEX swaps, but they were designed differently, and the differences are visible in everyday use — addresses, wallets, fees and how transactions behave.

## EVM chains: one virtual machine, many networks

The Ethereum Virtual Machine (EVM) is the execution environment pioneered by Ethereum. Many independent chains run compatible versions of it, which is why the same wallet (MetaMask, for example) and the same address format — `0x` followed by 40 hexadecimal characters — work across all of them. Tokens follow the ERC-20 standard, contracts are written in languages like Solidity, and transactions execute in a single-threaded sequence per contract: calls are synchronous, meaning a swap contract can pull your token, trade, and return the output inside one atomic transaction.

Fees on EVM chains are called gas and are paid in the chain's native coin (ETH, BNB, MATIC and so on). You need a small balance of the native coin on each chain you use, even if the tokens you trade are stablecoins.

## TON: a different architecture

TON (The Open Network) was designed around sharding and asynchronous message passing. Contracts communicate by sending messages to each other rather than calling each other directly, and a single user action can unfold as a chain of messages across several contracts. Tokens on TON are called jettons and follow the TEP-74 standard; each jetton has a master contract and per-owner wallet contracts, which is why a TON token balance lives in its own small contract rather than in a single shared ledger.

Addresses look different too: TON addresses are typically shown in a user-friendly form starting with `EQ` or `UQ`, and wallets are usually TON-specific (Tonkeeper, MyTonWallet, or the wallet built into Telegram). Fees are paid in Toncoin (TON) and are generally small; because execution is asynchronous, a swap may complete in a few steps, and interfaces show progress accordingly.

## What this means when you swap

- **Wallets differ.** An EVM wallet cannot hold TON assets and vice versa. Cross-chain interfaces ask you to connect the appropriate wallet on each side, or to provide a destination address on the other network.
- **Addresses are not interchangeable.** Sending EVM assets to a TON address (or the reverse) is not possible directly; cross-chain swaps route through liquidity and bridging mechanisms behind the scenes. Always check which network an address belongs to before confirming.
- **Approvals differ.** EVM swaps use ERC-20 approvals; TON jetton swaps work through jetton wallet contracts and transfers, so the confirmation flow looks different.
- **Fees and speed differ.** Each chain has its own fee market and confirmation time. A quote that spans chains accounts for fees on both sides; a good interface itemizes them.

## Choosing where to trade

Neither family is universally "better"; they host different ecosystems, tokens and liquidity. The same asset may exist on both (for example, a token issued natively on BNB Chain and as a jetton on TON), with separate pools and prices on each. What matters for a swap is where the liquidity for your pair actually is, what the total fees are, and whether your wallet setup matches the network.

## Key takeaways

- EVM chains share the Ethereum Virtual Machine, `0x` addresses and ERC-20 tokens; TON uses asynchronous messaging, jettons and `EQ`/`UQ` addresses.
- Wallets and addresses are not interchangeable between the two families — cross-chain swaps handle the translation for you, but you must verify networks and destination addresses.
- Fees are paid in each chain's native coin, and execution styles differ: atomic on EVM, message-based on TON.
- Liquidity is per-network; the best route depends on where the deep pools for your pair are.
