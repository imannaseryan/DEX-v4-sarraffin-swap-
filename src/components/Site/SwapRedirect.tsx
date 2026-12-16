"use client";

import { useEffect } from 'react';
import Link from 'next/link';
import styles from './site.module.css';

/** /swap/ and /<lang>/swap/ are aliases used by article links; the swap lives at /. */
export default function SwapRedirect() {
  useEffect(() => {
    window.location.replace('/');
  }, []);
  return (
    <div className={styles.shell}>
      <main className={styles.main}>
        <h1 className={styles.pageTitle}>Sarraff Swap</h1>
        <p className={styles.pageIntro}>
          Taking you to the swap… If nothing happens, <Link href="/">open the Sarraff swap</Link>.
        </p>
      </main>
    </div>
  );
}
