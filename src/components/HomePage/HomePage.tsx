"use client";

import type { NextPage } from 'next';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './index.module.css';
import ButtonFaq from '../ButtonElement/ButtonFaq';
import Link from 'next/link';
import { useSwapEngine } from '../Swap/useSwapEngine';
import { CHAINS, DESTINATION_CHAINS, SOURCE_CHAINS } from '@/lib/swap/chains';
import { formatAmount, formatBpsPct, formatUsd, rateText, sanitizeAmountInput, shortenAddress } from '@/lib/swap/format';
import { fill } from '@/lib/swap/i18n';
import { looksLikeAddress } from '@/lib/swap/tokens';
import type { ChainKey, TokenInfo } from '@/lib/swap/types';
import { CHROME, Prefs, usePrefs } from '../Site/prefs';
import { SiteFooter } from '../Site/SiteHeader';
import WalletTag from '../Wallet/WalletTag';


// Sarraff DEX home — the owner's original layout, unchanged. The exchange
// card is wired to the Swap v2 engine (live multi-provider quotes from the
// swap Worker API: PancakeSwap, STON.fi, DeDust, 0x, Rango, Jupiter).
// The old hardcoded rate is gone: a failed quote looks failed.

function TokenGlyph({ token }: { token: TokenInfo }) {
  // Keep the owner's own icons for the default pair.
  if (token.symbol === 'KRNT') {
    return <Image className={styles.iconbase3} width={24} height={24} sizes="100vw" alt="" src="/homePage/icon/logo.svg" />;
  }
  if (token.symbol === 'WBNB') {
    return <Image className={styles.iconbase3} width={24} height={24} sizes="100vw" alt="" src="liquidityPage/icon/ETH.svg" />;
  }
  if (token.logoURI) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`${styles.iconbase3} ${styles.tokenImg}`} src={token.logoURI} alt="" width={24} height={24} />;
  }
  return <span className={`${styles.iconbase3} ${styles.tokenInitial}`}>{token.symbol.slice(0, 1)}</span>;
}

function TokenPanel({
  tokens,
  selected,
  disabledAddress,
  chain,
  onPick,
  onClose,
  resolveImport,
  searchPlaceholder,
  noTokenText,
  ariaLabel,
}: {
  tokens: TokenInfo[];
  selected: TokenInfo;
  disabledAddress?: string;
  chain: ChainKey;
  onPick: (t: TokenInfo) => void;
  onClose: () => void;
  resolveImport: (chain: ChainKey, address: string) => Promise<TokenInfo | null>;
  searchPlaceholder: string;
  noTokenText: string;
  ariaLabel: string;
}) {
  const [q, setQ] = useState('');
  const [imported, setImported] = useState<TokenInfo | null>(null);
  const [importing, setImporting] = useState(false);
  const query = q.trim().toLowerCase();
  const list = tokens.filter(
    (tok) =>
      !query ||
      tok.symbol.toLowerCase().includes(query) ||
      tok.name.toLowerCase().includes(query) ||
      tok.address.toLowerCase() === query,
  );
  useEffect(() => {
    setImported(null);
    if (!looksLikeAddress(chain, q.trim())) return;
    let live = true;
    setImporting(true);
    void resolveImport(chain, q.trim()).then((tok) => {
      if (live) {
        setImported(tok);
        setImporting(false);
      }
    });
    return () => {
      live = false;
    };
  }, [q, chain, resolveImport]);

  return (
    <div className={styles.panel} role="listbox" aria-label={ariaLabel}>
      <input
        className={styles.panelSearch}
        placeholder={searchPlaceholder}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <div className={styles.panelList}>
        {list.map((tok) => {
          const disabled = disabledAddress && tok.address.toLowerCase() === disabledAddress.toLowerCase();
          return (
            <button
              key={tok.address}
              type="button"
              role="option"
              aria-selected={tok.address.toLowerCase() === selected.address.toLowerCase()}
              className={`${styles.panelRow} ${tok.address.toLowerCase() === selected.address.toLowerCase() ? styles.panelRowActive : ''}`}
              disabled={!!disabled}
              onClick={() => {
                onPick(tok);
                onClose();
              }}
            >
              <TokenGlyph token={tok} />
              <span className={styles.panelSym}>{tok.symbol}</span>
              <span className={styles.panelName}>{tok.name}</span>
              {tok.pinned && <span className={styles.panelPin}>KRNT</span>}
            </button>
          );
        })}
        {importing && <div className={styles.panelNote}>…</div>}
        {imported && !list.some((x) => x.address.toLowerCase() === imported.address.toLowerCase()) && (
          <button
            type="button"
            className={styles.panelRow}
            onClick={() => {
              onPick(imported);
              onClose();
            }}
          >
            <TokenGlyph token={imported} />
            <span className={styles.panelSym}>{imported.symbol}</span>
            <span className={styles.panelName}>{shortenAddress(imported.address)}</span>
          </button>
        )}
        {list.length === 0 && !imported && !importing && <div className={styles.panelNote}>{noTokenText}</div>}
      </div>
    </div>
  );
}

function ChainPanel({
  chains,
  selected,
  onPick,
  onClose,
  ariaLabel,
  destText,
}: {
  chains: ChainKey[];
  selected: ChainKey;
  onPick: (c: ChainKey) => void;
  onClose: () => void;
  ariaLabel: string;
  destText: string;
}) {
  return (
    <div className={styles.panel} role="listbox" aria-label={ariaLabel}>
      <div className={styles.panelList}>
        {chains.map((key) => (
          <button
            key={key}
            type="button"
            role="option"
            aria-selected={key === selected}
            className={`${styles.panelRow} ${key === selected ? styles.panelRowActive : ''}`}
            onClick={() => {
              onPick(key);
              onClose();
            }}
          >
            <span className={styles.chainDot} aria-hidden="true" />
            <span className={styles.panelSym}>{CHAINS[key].name}</span>
            <span className={styles.panelName}>{CHAINS[key].nativeSymbol}</span>
            {CHAINS[key].crossChainOnly && <span className={styles.panelPin}>{destText}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

const HomePage: NextPage = () => {
  const { lang, theme, applyLang, applyTheme } = usePrefs();
  const c = CHROME[lang];
  const e = useSwapEngine(lang, '100');
  const t = e.t;
  const [openPanel, setOpenPanel] = useState<'sellToken' | 'buyToken' | 'sellChain' | 'buyChain' | null>(null);
  const [showAlts, setShowAlts] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Close selector panels on outside click / Escape.
  useEffect(() => {
    if (!openPanel) return;
    const onDoc = (ev: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(ev.target as Node)) setOpenPanel(null);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setOpenPanel(null);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [openPanel]);

  const q = e.selectedQuote;
  const quoting = e.quote.status === 'quoting';
  const rateLine = q
    ? rateText(q.sellAmount, e.sellToken.decimals, e.sellToken.symbol, q.buyAmount, e.buyToken.decimals, e.buyToken.symbol)
    : `1 ${e.sellToken.symbol} = ${quoting ? '…' : '—'} ${e.buyToken.symbol}`;
  const routeLine = q ? (q.routeSummary ? `${q.routeSummary} (${t.via} ${q.provider})` : q.provider) : '';
  const alternatives = e.quote.best
    ? [e.quote.best, ...e.quote.alternatives].filter(
        (x, i, arr) => arr.findIndex((y) => y.quoteId === x.quoteId) === i && x.quoteId !== q?.quoteId,
      )
    : e.quote.alternatives;

  const helperText = (() => {
    if (e.execPhase === 'success' && e.result) return null;
    if (e.execPhase === 'failed' && e.failMessage) return null;
    if (!e.sourceAddress) return c.connectFirst;
    if (e.failMessage) return e.failMessage;
    return c.enterAmounts;
  })();

  return (
    <div className={styles.home}>
      <div className={styles.bg} />
      <div className={styles.menu}>
        <div className={styles.logo}>
          <Image className={styles.photo2021110817252} width={55} height={56.2} sizes="100vw" alt="" src="/logo-v2.png" />
          <b className={styles.kiba}>SARRAFF.in</b>
        </div>
        <div className={styles.menu1}>
          <div className={styles.logoDexfull}>
            <div className={styles.logoDexfullChild} />
          </div>
          <nav className={styles.menu2} aria-label="Sarraff">
            <Link href="/" className={styles.menuItemHorizontalitem} style={{ textDecoration: 'none' }} aria-current="page">
              <div className={styles.title}>{c.home}</div>
            </Link>
            <Link href="/liquidity/" className={styles.menuItemHorizontalitem1} style={{ textDecoration: 'none' }}>
              <div className={styles.title}>{c.liquidity}</div>
            </Link>
            <Link href="/minting/" className={styles.menuItemHorizontalitem2} style={{ textDecoration: 'none' }}>
              <div className={styles.title}>{c.minting}</div>
              <div className={styles.iconWrapper}>
                <Image className={styles.iconbase} width={16} height={16} sizes="100vw" alt="" src="homePage/icon/base.svg" />
              </div>
            </Link>
            <Link href="/developer/" className={styles.menuItemHorizontalitem2} style={{ textDecoration: 'none' }}>
              <div className={styles.title}>{c.developer}</div>
              <div className={styles.iconWrapper}>
                <Image className={styles.iconbase} width={16} height={16} sizes="100vw" alt="" src="homePage/icon/base.svg" />
              </div>
            </Link>
          </nav>
        </div>
        <div className={styles.buttonFaq}>
          <Link href="/faq">
            <ButtonFaq text={c.faq} />
          </Link>
        </div>
        <div className={styles.itemRight}>
          <Prefs lang={lang} theme={theme} onLang={applyLang} onTheme={applyTheme} />
          <Image className={styles.iconuser} width={40} height={40} sizes="100vw" alt="" src="homePage/icon/user.svg" />
          <WalletTag lang={lang} />
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.mbListicon6}>
          <Image className={styles.coinIcon} width={52} height={32} sizes="100vw" alt="" src="homePage/icon/coin.svg" />
          <div className={styles.info}>
            <div className={styles.busdusdc} dir="ltr">
              <span className={styles.busd}>{e.sellToken.symbol}/</span>
              <b className={styles.usdc}>{e.buyToken.symbol}</b>
            </div>
            <Image className={styles.iconiconarrowExchangeSwap} width={24} height={24} sizes="100vw" alt="" src="homePage/icon/arrow-exchange-swap.svg" />
          </div>
        </div>
        <b className={styles.usdc1} dir="ltr">{rateLine}</b>

        <div className={styles.cardExchange} ref={cardRef}>
          {/* Network selection — the one new row, in the card's own style */}
          <div className={styles.chainRow}>
            <div className={styles.chainPick}>
              <button
                type="button"
                className={styles.chainPill}
                aria-haspopup="listbox"
                aria-expanded={openPanel === 'sellChain'}
                onClick={() => setOpenPanel(openPanel === 'sellChain' ? null : 'sellChain')}
              >
                <span className={styles.chainDot} aria-hidden="true" />
                {e.sellDef.name}
                <span className={styles.chev} aria-hidden="true">▾</span>
              </button>
              {openPanel === 'sellChain' && (
                <ChainPanel chains={SOURCE_CHAINS} selected={e.sellChain} onPick={e.applySellChain} onClose={() => setOpenPanel(null)} ariaLabel={c.selectNetwork} destText={c.dest} />
              )}
            </div>
            <span className={styles.chainArrow} aria-hidden="true">→</span>
            <div className={styles.chainPick}>
              <button
                type="button"
                className={styles.chainPill}
                aria-haspopup="listbox"
                aria-expanded={openPanel === 'buyChain'}
                onClick={() => setOpenPanel(openPanel === 'buyChain' ? null : 'buyChain')}
              >
                <span className={styles.chainDot} aria-hidden="true" />
                {e.buyDef.name}
                <span className={styles.chev} aria-hidden="true">▾</span>
              </button>
              {openPanel === 'buyChain' && (
                <ChainPanel chains={DESTINATION_CHAINS} selected={e.buyChain} onPick={e.applyBuyChain} onClose={() => setOpenPanel(null)} ariaLabel={c.selectNetwork} destText={c.dest} />
              )}
            </div>
            <label className={styles.slipPick}>
              <span className={styles.slipLabel}>{t.slippage}</span>
              <select
                className={styles.slipSelect}
                value={e.slippageBps}
                onChange={(ev) => e.changeSlippage(parseInt(ev.target.value, 10))}
                aria-label={t.slippage}
              >
                <option value={10}>0.1%</option>
                <option value={50}>0.5%</option>
                <option value={100}>1%</option>
                <option value={300}>3%</option>
              </select>
            </label>
          </div>

          <div className={styles.pay}>
            <div className={styles.note}>
              <div className={styles.bsc}>{c.pay}</div>
              <div className={styles.available0}>
                {c.available}:{' '}
                <span dir="ltr">
                  {e.sourceAddress && e.sellBalance !== null
                    ? `${formatAmount(e.sellBalance, e.sellToken.decimals)} ${e.sellToken.symbol}`
                    : `0 ${e.sellToken.symbol}`}
                </span>
                {e.sourceAddress && e.sellBalance !== null && e.sellBalance > 0n && (
                  <button type="button" className={styles.maxBtn} onClick={e.applyMax}>
                    {t.max}
                  </button>
                )}
              </div>
            </div>
            <div className={styles.inputGroupwDropdown}>
              <button
                type="button"
                className={styles.dropdown}
                aria-haspopup="listbox"
                aria-expanded={openPanel === 'sellToken'}
                onClick={() => setOpenPanel(openPanel === 'sellToken' ? null : 'sellToken')}
              >
                <TokenGlyph token={e.sellToken} />
                <span className={styles.label}>{e.sellToken.symbol}</span>
                <span className={styles.chevDrop} aria-hidden="true">▾</span>
              </button>
              <input
                className={styles.input}
                inputMode="decimal"
                value={e.amountIn}
                onChange={(ev) => e.setAmountIn(sanitizeAmountInput(ev.target.value))}
                placeholder="0"
                dir="ltr"
                aria-label={c.payAmount}
              />
              {openPanel === 'sellToken' && (
                <TokenPanel
                  tokens={e.sellTokens}
                  selected={e.sellToken}
                  disabledAddress={!e.crossChain ? e.buyToken.address : undefined}
                  chain={e.sellChain}
                  onPick={e.pickSellToken}
                  onClose={() => setOpenPanel(null)}
                  resolveImport={e.resolveImport}
                  searchPlaceholder={t.searchToken}
                  noTokenText={c.noToken}
                  ariaLabel={c.selectToken}
                />
              )}
            </div>
            {e.sellUsd !== null && <div className={styles.usdLine}>≈ {formatUsd(e.sellUsd)}</div>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '8px 0' }}>
            <button
              type="button"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
              onClick={e.flip}
              disabled={e.destinationOnly}
              title={c.flip}
              aria-label={c.flip}
            >
              <Image className={styles.iconiconarrowDown2} width={32} height={32} sizes="100vw" alt="" src="homePage/icon/arrow-down-2.svg" />
            </button>
          </div>

          <div className={styles.pay}>
            <div className={styles.note}>
              <div className={styles.bsc}>{c.receive}</div>
              <div className={styles.available01}>
                {c.available}:{' '}
                <span dir="ltr">
                  {e.sourceAddress && e.buyBalance !== null
                    ? `${formatAmount(e.buyBalance, e.buyToken.decimals)} ${e.buyToken.symbol}`
                    : `0 ${e.buyToken.symbol}`}
                </span>
              </div>
            </div>
            <div className={styles.inputGroupwDropdown}>
              <button
                type="button"
                className={styles.dropdown}
                aria-haspopup="listbox"
                aria-expanded={openPanel === 'buyToken'}
                onClick={() => setOpenPanel(openPanel === 'buyToken' ? null : 'buyToken')}
              >
                <TokenGlyph token={e.buyToken} />
                <span className={styles.label}>{e.buyToken.symbol}</span>
                <span className={styles.chevDrop} aria-hidden="true">▾</span>
              </button>
              <input
                className={styles.input}
                value={quoting && !q ? '…' : e.receiveText || '0'}
                readOnly
                placeholder="0"
                dir="ltr"
                aria-label={c.receiveAmount}
                aria-live="polite"
              />
              {openPanel === 'buyToken' && (
                <TokenPanel
                  tokens={e.buyTokens}
                  selected={e.buyToken}
                  disabledAddress={!e.crossChain ? e.sellToken.address : undefined}
                  chain={e.buyChain}
                  onPick={e.pickBuyToken}
                  onClose={() => setOpenPanel(null)}
                  resolveImport={e.resolveImport}
                  searchPlaceholder={t.searchToken}
                  noTokenText={c.noToken}
                  ariaLabel={c.selectToken}
                />
              )}
            </div>
            {e.buyUsd !== null && q && <div className={styles.usdLine}>≈ {formatUsd(e.buyUsd)}</div>}
          </div>

          {e.destinationOnly && (
            <div className={styles.pay}>
              <div className={styles.note}>
                <div className={styles.bsc}>{fill(t.recipientLabel, { chain: e.buyDef.name })}</div>
              </div>
              <div className={styles.inputGroupwDropdown}>
                <input
                  className={`${styles.input} ${styles.recipientInput}`}
                  placeholder={fill(t.recipientPlaceholder, { chain: e.buyDef.name })}
                  value={e.recipientInput}
                  onChange={(ev) => e.setRecipientInput(ev.target.value.trim())}
                  autoComplete="off"
                  spellCheck={false}
                  dir="ltr"
                  aria-label={fill(t.recipientLabel, { chain: e.buyDef.name })}
                  aria-invalid={e.recipientInput.trim() !== '' && !e.manualRecipient}
                />
              </div>
            </div>
          )}

          <div className={styles.info}>
            <div className={styles.bsc} dir="ltr">{rateLine}</div>
            <Image className={styles.iconiconarrowExchangeSwap} width={24} height={24} sizes="100vw" alt="" src="homePage/icon/arrow-exchange-swap.svg" />
          </div>

          {q && e.quote.status !== 'quote-error' && (
            <div className={styles.qDetails} aria-live="polite">
              <div className={styles.qRow}>
                <span className={styles.qLabel}>{t.route}</span>
                <span className={styles.qValue} dir="ltr">
                  {routeLine}
                  {e.crossChain && ` · ${e.sellDef.shortName} → ${e.buyDef.shortName}`}
                </span>
              </div>
              {q.hops.length > 1 && (
                <div className={styles.qRow}>
                  <span className={styles.qLabel} />
                  <span className={`${styles.qValue} ${styles.qMuted}`}>
                    {q.hops.map((h) => `${h.dex} ${formatBpsPct(h.shareBps)}`).join(' · ')}
                  </span>
                </div>
              )}
              <div className={styles.qRow}>
                <span className={styles.qLabel}>{t.priceImpact}</span>
                <span className={`${styles.qValue} ${e.impactRed ? styles.qRed : e.impactAmber ? styles.qAmber : ''}`} dir="ltr">
                  {formatBpsPct(q.priceImpactBps)}
                </span>
              </div>
              <div className={styles.qRow}>
                <span className={styles.qLabel}>{t.minReceived}</span>
                <span className={styles.qValue} dir="ltr">
                  {formatAmount(q.buyAmountMin, e.buyToken.decimals)} {e.buyToken.symbol}
                </span>
              </div>
              <div className={styles.qRow}>
                <span className={styles.qLabel}>{t.networkFee}</span>
                <span className={styles.qValue} dir="ltr">≈ {formatUsd(q.networkFeeUsd)}</span>
              </div>
              <div className={styles.qRow}>
                <span className={`${styles.qValue} ${styles.qFee}`}>
                  {!q.feeBearing || q.fee.bps === 0
                    ? t.noBrandFee
                    : q.fee.takenIn === 'sell'
                      ? fill(t.brandFeeFromPay, { pct: formatBpsPct(q.fee.bps), usd: formatUsd(q.fee.usd) })
                      : fill(t.brandFeeIncluded, { pct: formatBpsPct(q.fee.bps), usd: formatUsd(q.fee.usd) })}
                </span>
              </div>
              <div className={styles.qRow}>
                <span className={`${styles.qValue} ${styles.qMuted}`}>
                  {e.quote.status === 'stale' ? t.quoteStale : fill(t.quoteIn, { s: String(e.quote.secondsToRefresh) })}
                </span>
                {alternatives.length > 0 && (
                  <button type="button" className={styles.altToggle} aria-expanded={showAlts} onClick={() => setShowAlts((v) => !v)}>
                    {t.otherRoutes} ({alternatives.length}) {showAlts ? '▾' : '▸'}
                  </button>
                )}
              </div>
              {showAlts && alternatives.length > 0 && (
                <div className={styles.altList}>
                  {alternatives.map((alt) => (
                    <button key={alt.quoteId} type="button" className={styles.altRow} onClick={() => e.quote.selectQuote(alt)}>
                      <span>
                        {formatAmount(alt.buyAmount, e.buyToken.decimals)} {e.buyToken.symbol}
                        <span className={styles.altMeta}>
                          {' '}
                          · {alt.routeSummary || alt.provider} · {t.via} {alt.provider} · {t.priceImpact} {formatBpsPct(alt.priceImpactBps)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {e.crossChain && <div className={`${styles.qNote} ${styles.qMuted}`}>{t.crossChainNote}</div>}
            </div>
          )}

          {e.thinPoolNoteApplies && (
            <div className={`${styles.qNote} ${styles.qAmber}`}>
              ⚠ {t.thinPoolNote}{' '}
              <Link href="/faq/">{t.thinPoolLink}</Link>
            </div>
          )}
          {e.impactAmber && (
            <div className={`${styles.qNote} ${styles.qAmber}`} role="alert">
              ⚠ {t.impactAmberBanner}
            </div>
          )}
          {e.impactRed && (
            <div className={`${styles.qNote} ${styles.qRed}`} role="alert">
              ⚠ {t.impactRedBanner}
            </div>
          )}
          {e.quote.status === 'no-route' && e.sellAmountBase && (
            <div className={`${styles.qNote} ${styles.qMuted}`} role="status">
              {t.noRoute} {t.noRouteHint}
            </div>
          )}
          {e.quote.status === 'quote-error' && (
            <div className={`${styles.qNote} ${styles.qRed}`} role="alert">
              ⚠ {t.quotesUnavailable}
            </div>
          )}
          {e.execPhase === 'success' && e.result && (
            <div className={`${styles.qNote} ${styles.qGreen}`} role="status">
              ✓ {t.swapSuccess}
              {e.result.receivedText && (
                <>
                  {' — '}
                  {t.received}: {e.result.receivedText}
                </>
              )}
              {e.result.explorerUrl && (
                <>
                  {' · '}
                  <a href={e.result.explorerUrl} target="_blank" rel="noopener noreferrer">
                    {t.viewTx}
                  </a>
                </>
              )}
            </div>
          )}
          {e.execPhase === 'failed' && e.failMessage && (
            <div className={`${styles.qNote} ${styles.qRed}`} role="alert">
              ⚠ {t.swapFailed}: {e.failMessage}
            </div>
          )}

          <div className={styles.btn5}>
            {e.cta.kind === 'connect-solana' ? (
              <div className={styles.solRow}>
                <button type="button" className={styles.btn6} onClick={() => e.connectSolana('phantom')} disabled={e.solConnecting}>
                  <b className={styles.bsc}>Phantom</b>
                </button>
                <button type="button" className={styles.btn6} onClick={() => e.connectSolana('solflare')} disabled={e.solConnecting}>
                  <b className={styles.bsc}>Solflare</b>
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={`${styles.btn6} ${e.cta.kind === 'arm' ? styles.btnArm : ''}`}
                onClick={e.cta.onClick}
                disabled={e.cta.disabled}
              >
                <b className={styles.bsc}>{e.cta.label}</b>
              </button>
            )}
            {helperText &&
              (e.sourceAddress ? (
                <div className={styles.enterAnAmount}>{helperText}</div>
              ) : (
                <div className={styles.enterAnAmount} style={{ color: 'red' }}>
                  {helperText}
                </div>
              ))}
          </div>
        </div>

        <div className={styles.info1}>
          <div className={styles.bsc} dir="ltr">+227.543364 WBNB</div>
          <div className={styles.number1}>{c.past24}</div>
        </div>
        <div className={styles.tags}>
          <div className={styles.tag1}>
            <div className={styles.bsc}>24H</div>
          </div>
          <div className={styles.tag2}>
            <div className={styles.bsc}>1W</div>
          </div>
          <div className={styles.tag2}>
            <div className={styles.bsc}>1M</div>
          </div>
        </div>
        <div className={styles.chart}>
          <div className={styles.chart1}>
            <div className={styles.chartChild} />
            <Image className={styles.chartItem} width={841} height={293.5} sizes="100vw" alt="" src="homePage/icon/Vector 17.svg" />
          </div>
          <div className={styles.time}>
            <div className={styles.bsc} dir="ltr">11:30 AM</div>
            <div className={styles.bsc} dir="ltr">7:30 PM</div>
            <div className={styles.bsc} dir="ltr">3:30 AM</div>
            <div className={styles.bsc} dir="ltr">10:35 AM</div>
          </div>
        </div>
      </div>

      <SiteFooter lang={lang} />
    </div>
  );
};

export default HomePage;
