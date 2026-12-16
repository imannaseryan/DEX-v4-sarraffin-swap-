import Link from "next/link";
import styles from "@/components/Site/site.module.css";
import { SiteFooter, SiteHeader } from "@/components/Site/SiteChrome";

export default function NotFound() {
  return (
    <div className={styles.shell}>
      <SiteHeader lang="en" rest="" langs={["en"]} />
      <main className={styles.main}>
        <h1 className={styles.pageTitle}>Page not found</h1>
        <p className={styles.pageIntro}>
          This page does not exist. Head back to the <Link href="/">swap</Link> or browse the{" "}
          <Link href="/learn/">Learn guides</Link>.
        </p>
      </main>
      <SiteFooter lang="en" />
    </div>
  );
}
