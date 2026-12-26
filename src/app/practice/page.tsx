import Brand from "@/components/Brand";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import Course from "./Course";
import styles from "./practice.module.css";

export const metadata = pageMetadata("/practice");

export default function Page() {
  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <header className={styles.nav}>
          <Brand />
          <span>Practice</span>
          <Link className="ml-auto" prefetch={false} href="/my">
            My projects
          </Link>
        </header>
        <main className={styles.course}>
          <p className={styles.kicker}>JavaScript · Interview prep</p>
          <h1>Practice algorithms</h1>
          <p className={styles.lead}>
            Write a solution, run the tests and see how it scales. Code and progress stay in this browser.
          </p>
          <Course />
        </main>
      </div>
    </div>
  );
}
