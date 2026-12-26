import { Check, X } from "lucide-react";
import type { Problem } from "../problems";
import type { Profile, Result, Sample } from "../runner.worker";
import styles from "../practice.module.css";

function growth(samples: Sample[]) {
  const positive = samples.slice(-3).filter((s) => s.ms > 0);
  if (positive.length < 3) return "Too little timing data";
  // A line fitted in log-log space measures the observed power-law exponent.
  const meanX = positive.reduce((sum, s) => sum + Math.log(s.n), 0) / positive.length;
  const meanY = positive.reduce((sum, s) => sum + Math.log(s.ms), 0) / positive.length;
  let xy = 0,
    xx = 0;
  for (const sample of positive) {
    const x = Math.log(sample.n) - meanX;
    xy += x * (Math.log(sample.ms) - meanY);
    xx += x * x;
  }
  const exponent = xy / xx;
  if (exponent < 0 || Math.max(...positive.map((s) => s.ms)) < 0.003) return "Too fast or noisy to classify";
  const trend =
    exponent < 0.4
      ? "Flat or slow growth"
      : exponent < 0.8
        ? "Sublinear"
        : exponent < 1.35
          ? "Near linear"
          : exponent < 1.75
            ? "Superlinear"
            : exponent < 2.25
              ? "Near quadratic"
              : "Steeper than quadratic";
  return trend + " · n^" + exponent.toFixed(2);
}

function Performance({ profile }: { profile: Profile }) {
  const max = Math.max(0.001, ...profile.samples.map((s) => s.ms));
  return (
    <section className={styles.performance}>
      <h3>Measured growth</h3>
      <strong>{growth(profile.samples)}</strong>
      <div className={styles.sample}>
        <span>Input</span>
        <span />
        <span>Time</span>
        <span>VM limit</span>
      </div>
      {profile.samples.map(({ n, ms, budgetKiB }) => (
        <div className={styles.sample} key={n}>
          <span>{n}</span>
          <span>
            <i style={{ width: Math.max(1, (100 * ms) / max) + "%" }} />
          </span>
          <span>{ms >= 0.001 ? ms.toFixed(3) : "<0.001"} ms</span>
          <span>{budgetKiB ? "≈" + budgetKiB + " KiB" : "—"}</span>
        </div>
      ))}
      {profile.note && <p role="status">Benchmark stopped. {profile.note}</p>}
      <details>
        <summary>How to read these numbers</summary>
        <p>
          Each bar shows the median time per call across three batches in QuickJS. The exponent is fitted to
          the last three sizes to reduce warm-up effects. Short runs are noisy. Similar growth, such as n and
          n log n, can be hard to distinguish.
        </p>
        <p>
          We narrow down the smallest heap limit that permits one call. Slow calls (35 ms or longer) skip this
          probe. This is a QuickJS limit during the call, after input preparation. It does not measure total
          browser RAM or establish worst-case complexity.
        </p>
      </details>
    </section>
  );
}

export default function Report({
  problem,
  results,
  profile,
}: {
  problem: Problem;
  results: Result[];
  profile?: Profile;
}) {
  const firstFailure = results.findIndex((r) => !r.ok);
  return (
    <>
      {profile && <Performance profile={profile} />}
      {results.length > 0 && (
        <p className="my-3 text-xs text-[#b6b9cf]">
          Test calls · {results.reduce((sum, r) => sum + r.ms, 0).toFixed(2)} ms total for completed calls
        </p>
      )}
      {problem.tests.map((test, i) => {
        const result = results[i];
        return (
          <details className={styles.test} key={i} open={i === firstFailure} data-pass={result?.ok}>
            <summary>
              {result ? result.ok ? <Check /> : <X /> : <span>{String(i + 1).padStart(2, "0")}</span>}
              {test.label}
              {result && <small>{result.ok ? "Passed" : "Failed"}</small>}
            </summary>
            <dl>
              <dt>Arguments</dt>
              <dd>{test.args.map((arg) => JSON.stringify(arg)).join(", ")}</dd>
              <dt>Expected</dt>
              <dd>{JSON.stringify(test.expected)}</dd>
              {result && (
                <>
                  <dt>{result.error ? "Error" : "Returned"}</dt>
                  <dd>{result.error || result.actual}</dd>
                </>
              )}
            </dl>
          </details>
        );
      })}
    </>
  );
}
