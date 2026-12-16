"use client";

import { useState } from 'react';
import Link from 'next/link';
import styles from './faq.module.css';

export interface FaqAccordionItem {
  question: string;
  answerHtml: string;
  learnMore?: string;
}

/** Accordion in the owner's existing FAQ style (his /faq CSS module, adapted). */
export default function FaqAccordion({
  items,
  learnMoreLabel,
}: {
  items: FaqAccordionItem[];
  learnMoreLabel: string;
}) {
  const [openId, setOpenId] = useState<number | null>(0);
  return (
    <div className={styles.faqList}>
      {items.map((item, i) => (
        <div key={i} className={styles.faqItem}>
          <button
            className={styles.faqQuestion}
            onClick={() => setOpenId(openId === i ? null : i)}
            aria-expanded={openId === i}
          >
            <span>{item.question}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="24"
              height="24"
              className={`${styles.faqIcon} ${openId === i ? styles.open : ''}`}
              aria-hidden="true"
            >
              <path fill="none" d="M0 0h24v24H0z" />
              <path d="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z" />
            </svg>
          </button>
          <div className={`${styles.faqAnswer} ${openId === i ? styles.open : ''}`}>
            <div className={styles.faqAnswerContent}>
              <div dangerouslySetInnerHTML={{ __html: item.answerHtml }} />
              {item.learnMore && (
                <p>
                  <Link href={item.learnMore} className={styles.learnMore}>
                    {learnMoreLabel} →
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
