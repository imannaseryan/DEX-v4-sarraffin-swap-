import Image from 'next/image';
import Link from 'next/link';
import { getArticleMetas } from '@/lib/content';
import { JETTON_URL, POOL_URL } from '@/lib/tonContent';
import styles from './site.module.css';

/**
 * Server-rendered content below the swap widget: what Sarraff is, how the swap
 * works, a safety checklist, the TON block and Learn teasers — so visitors and
 * crawlers see real text, not only the widget. Facts: swap code in this repo
 * (PancakeSwap V2 router, no Sarraff fee) + KARNET knowledge base.
 */
export default function HomeSections() {
  const teasers = getArticleMetas('en').filter((m) =>
    ['what-is-a-dex', 'your-first-safe-trade', 'wallet-safety-seed-phrases', 'ton-swaps-jettons-pools'].includes(m.slug),
  );
  return (
    <section className={styles.main} aria-label="About Sarraff">
      <div className={styles.articleWrap}>
        <h2 className={styles.sectionTitle} style={{ marginTop: 8 }}>
          What is Sarraff?
        </h2>
        <div className={styles.prose}>
          <p>
            Sarraff is a FinTech media and crypto-education brand in the KARNET ecosystem. This page
            is its non-custodial swap interface for KRNT/WBNB on BNB Chain: your wallet stays yours,
            trades execute through the PancakeSwap router contract, and Sarraff never holds your
            funds or your keys. Around the swap, Sarraff Learn publishes plain-language guides on
            wallet safety, market literacy and how decentralized exchanges actually work.
          </p>
        </div>

        <h2 className={styles.sectionTitle}>How the swap works</h2>
        <ol className={styles.steps}>
          <li className={styles.step}>
            <span className={styles.stepNum}>1</span>
            <div>
              <div className={styles.stepName}>Connect your wallet</div>
              <div className={styles.stepText}>
                Use any Web3 wallet (MetaMask, Trust Wallet, Ledger and more). Keep a little BNB in
                the wallet for network gas.
              </div>
            </div>
          </li>
          <li className={styles.step}>
            <span className={styles.stepNum}>2</span>
            <div>
              <div className={styles.stepName}>Enter an amount</div>
              <div className={styles.stepText}>
                The interface estimates your output from the PancakeSwap KRNT/WBNB pool. The estimate
                is not a promise — the pool price moves with every trade.
              </div>
            </div>
          </li>
          <li className={styles.step}>
            <span className={styles.stepNum}>3</span>
            <div>
              <div className={styles.stepName}>Approve, then confirm</div>
              <div className={styles.stepText}>
                First-time swaps ask for a token approval, then the swap itself. Sarraff takes no fee
                from your trade: you pay the pool’s built-in liquidity-provider fee (part of the pool
                price) and BNB Chain gas. Check the final amounts in your wallet before confirming.
              </div>
            </div>
          </li>
          <li className={styles.step}>
            <span className={styles.stepNum}>4</span>
            <div>
              <div className={styles.stepName}>Verify on-chain</div>
              <div className={styles.stepText}>
                KRNT contract <code>0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B</code>, PancakeSwap V2
                router <code>0x10ED43C718714eb63d5aA57B78B54704E256024E</code>. Confirm your
                transaction on BscScan after it lands.
              </div>
            </div>
          </li>
        </ol>

        <h2 className={styles.sectionTitle}>Safety checklist</h2>
        <div className={styles.prose}>
          <ul>
            <li>Verify the KRNT contract address character for character — fake tokens copy names and logos.</li>
            <li>Test with a small amount first, especially with a new wallet or a new pool.</li>
            <li>Review token approvals regularly and revoke ones you no longer use.</li>
            <li>Never share your seed phrase. The Sarraff and KARNET teams will never ask for it.</li>
            <li>
              New to this? Start with <Link href="/learn/your-first-safe-trade/">Your first safe trade</Link>{' '}
              and <Link href="/learn/wallet-safety-seed-phrases/">Wallet safety: seed phrases</Link>.
            </li>
          </ul>
        </div>

        <h2 className={styles.sectionTitle}>KRNT also lives on TON</h2>
        <div className={styles.prose}>
          <p>
            Inside Telegram, KRNT runs on TON as a jetton (master{' '}
            <code>EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-</code>). Its STON.fi pool against
            GRAM holds about $1 of liquidity with zero trades as of 2026-12-16 — a presence and
            price-reference placeholder, not a market, so any meaningful swap there would suffer
            extreme price impact. Read the honest breakdown before touching it.
          </p>
        </div>
        <div className={styles.linkList}>
          <Link className={styles.extLink} href="/ton/">
            <span>KRNT on TON — jetton, pool and how to verify</span>
            <span>→</span>
          </Link>
          <a className={styles.extLink} href={JETTON_URL} target="_blank" rel="noopener noreferrer">
            <span>KRNT jetton master — Tonviewer</span>
            <span>→</span>
          </a>
          <a className={styles.extLink} href={POOL_URL} target="_blank" rel="noopener noreferrer">
            <span>STON.fi KRNT/GRAM pool — Tonviewer</span>
            <span>→</span>
          </a>
        </div>
      </div>

      <h2 className={styles.sectionTitle}>Start learning</h2>
      <div className={styles.cardGrid}>
        {teasers.map((m) => (
          <Link key={m.slug} href={`/learn/${m.slug}/`} className={styles.card}>
            <Image src={m.ogImage} alt={m.title} width={1200} height={630} className={styles.cardImg} />
            <div className={styles.cardBody}>
              <div className={styles.cardMeta}>
                {m.category} · {m.date}
              </div>
              <div className={styles.cardTitle}>{m.title}</div>
              <div className={styles.cardDesc}>{m.description}</div>
              <div className={styles.cardCta}>Read the guide →</div>
            </div>
          </Link>
        ))}
      </div>

      <div className={styles.disclaimer}>
        Education, not financial advice. Nothing on this page recommends buying or selling any asset.
        KRNT is a utility token in the KARNET ecosystem; it is not equity and carries no ownership or
        revenue rights. Verify contract addresses from official sources and test with small amounts
        first.
      </div>
    </section>
  );
}
