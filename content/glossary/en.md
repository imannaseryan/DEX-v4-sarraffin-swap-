---
title: Crypto Glossary — Precise Definitions in Plain Language
description: 30+ precise, short definitions of core crypto terms: seed phrase, DEX, liquidity pool, slippage, rug pull, stablecoin, market cap and more — by Sarraff Learn.
slug: glossary
type: glossary
lang: en
date: 2026-12-16
---
Short definitions, written precisely. Each term links to the Sarraff guide that explains it in depth where one exists.

## Address

A public string identifying a wallet or contract on a blockchain. Sharing your address is safe; it lets others send you assets and view your public balance. It never authorizes spending.

## AMM (Automated Market Maker)

A smart-contract pricing formula used by DEXs. Instead of an order book, the AMM prices trades from the ratio of tokens in a liquidity pool, so price moves mechanically as reserves change. See [What is a DEX?](/learn/what-is-a-dex/).

## Approval (Token Allowance)

Permission you grant a smart contract to spend a specified token from your wallet. Approvals persist until revoked, which is why old unlimited approvals are dangerous. See [Token approvals](/learn/token-approvals-silent-drain/).

## Block Explorer

A public website for inspecting blockchain data: transactions, addresses, contracts and token holders. BscScan (BNB Chain) and Etherscan (Ethereum) are examples. Explorers never need your seed phrase.

## Blockchain

An append-only ledger replicated across many computers (nodes). Transactions are batched into blocks, each block references the previous one, so quietly editing history would break every later block.

## Cold Wallet

A wallet whose keys stay offline, typically a hardware device. Used for savings and long-term holdings because malware on an internet-connected device cannot reach the keys.

## Consensus

The rules by which a blockchain's nodes agree on the next block without a central authority. Proof of Work (mining) and Proof of Stake (validators staking coins) are the two major families.

## Contract Address

The unique on-chain address of a token or smart contract. It is the only reliable identity of a token — names and logos can be copied in minutes. Always verify it from official sources.

## Custody

Who controls the keys to assets. Self-custody means you hold your own keys; custodial services hold them for you. "Not your keys, not your coins" summarizes the trade-off.

## DEX (Decentralized Exchange)

A trading venue implemented as smart contracts. Users swap from their own wallets against liquidity pools; no company takes custody. See [What is a DEX?](/learn/what-is-a-dex/).

## Gas Fee

The network fee paid to a blockchain's validators or miners to process a transaction. Gas is charged for computation, varies with congestion, and is usually paid even when a transaction fails.

## Hardware Wallet

A physical device that stores keys offline and signs transactions internally, so the seed phrase never touches an internet-connected computer. The standard tool for cold storage.

## Honeypot

A scam token engineered so victims can buy but cannot sell — for example through a hidden transfer restriction. Checking sellability and contract functions is part of the [60-second token check](/learn/60-second-token-check/).

## Hot Wallet

A wallet on an internet-connected device (phone or browser extension). Convenient for everyday amounts, exposed to malware and phishing. Treat it like cash in a pocket, not a vault.

## Jetton

TON's token standard (TEP-74). Unlike single-contract tokens, a jetton consists of a jetton master plus separate jetton wallet contracts per holder. See [How TON swaps work](/learn/ton-swaps-jettons-pools/).

## Jetton Master

The identity contract of a jetton: it holds total supply, metadata and minting rules. Exactly one exists per token, and its address is the only trustworthy identity — names and logos can be copied, a master address cannot.

## Jetton Wallet

The small contract holding one owner's balance of one jetton. Your TON wallet controls jetton wallet contracts; sending a jetton is a message between the sender's and recipient's jetton wallets.

## Liquidity

How easily an asset trades without moving its price much. Deep liquidity means large orders execute near the quoted price; thin liquidity means even small trades swing the price — and exits can vanish.

## Liquidity Pool

A smart contract holding reserves of two tokens that traders swap against. Liquidity providers deposit both sides and earn a share of trading fees, accepting risks such as impermanent loss.

## Market Cap

Token price multiplied by circulating supply. Market cap — not unit price — measures a token's total market value. A "cheap" token with a huge supply can be far more expensive in aggregate than a "pricey" one.

## Miner / Mining

In Proof of Work systems, miners compete to produce the next block by performing computational work, earning block rewards and fees. Mining secures networks such as Bitcoin.

## Node

A computer running a blockchain's software, storing the ledger and validating transactions and blocks. Thousands of independent nodes are what make a blockchain hard to censor or rewrite.

## Non-Custodial

A product design where the provider never holds user keys or assets. DEXs and self-custody wallets are non-custodial; the user signs every movement of funds personally.

## Phishing

Fraud that impersonates a trusted brand, support agent or website to trick you into revealing a seed phrase, signing a malicious transaction, or sending funds. Urgency and secrecy are its favorite tools.

## Price Impact

How much worse your average execution is than a pool's quoted price because your own trade moves the pool's ratio. Price impact grows with trade size relative to the pool; in thin pools it can consume most of a trade. See [How TON swaps work](/learn/ton-swaps-jettons-pools/).

## Private Key

The secret number that authorizes spending from an address. Whoever holds the private key controls the assets. It must never be shared, typed into websites, or stored in photos or cloud notes.

## Rug Pull

An exit scam: promoters attract buyers into a token, then remove liquidity or dump holdings, collapsing the price. Warning signs include anonymous teams, unlocked liquidity and concentrated supply. See [Spotting scams & rug pulls](/learn/spotting-scams-rug-pulls/).

## Seed Phrase

A sequence of 12 or 24 words (BIP39 standard, 2013) encoding a wallet's master key. It restores full control on any compatible wallet, which makes it both the ultimate backup and the ultimate target. See [Wallet safety & seed phrases](/learn/wallet-safety-seed-phrases/).

## Slippage

The difference between a trade's quoted price and its executed price. On DEXs it results from pool mechanics and intervening trades. Slippage tolerance is the maximum difference you agree to accept.

## Smart Contract

A program deployed on a blockchain that executes deterministically when called. DEXs, lending markets and token standards are smart contracts; their code — not a company's promise — enforces the rules.

## Stablecoin

A token designed to maintain a peg, usually to the US dollar. Fiat-reserved, crypto-collateralized and algorithmic designs carry different risks; a peg is a mechanism, not a guarantee. See [What is a stablecoin?](/learn/what-is-a-stablecoin/).

## Staking

Locking tokens to help secure a Proof of Stake network or a protocol, typically earning rewards. Rewards are compensation for risk and illiquidity, never a guaranteed return.

## Tokenomics

A token's supply design: total and circulating supply, issuance schedule, allocations, locks and utility. Serious evaluation reads tokenomics before price charts. Unpublished tokenomics are a red flag, not a mystery to fill with guesses.

## Validator

A Proof of Stake participant who proposes and attests to blocks, posting staked collateral that can be slashed for misbehavior. Validators replace miners as the network's security providers.

## Volatility

How sharply and frequently a price moves. High volatility means large percentage swings are normal; position sizing must assume them rather than be surprised by them. See [Reading the market without gambling](/learn/reading-the-market-without-gambling/).

## Wallet

Software or hardware that stores keys and signs transactions. A wallet does not contain coins — coins live on-chain; the wallet proves ownership and authorizes movement. See [Wallet safety & seed phrases](/learn/wallet-safety-seed-phrases/).
