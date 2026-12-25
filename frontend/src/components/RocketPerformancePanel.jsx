import { AlertTriangle, CheckCircle2, Gauge, Rocket, ShieldCheck, XCircle } from 'lucide-react';
import './RocketPerformancePanel.css';

export default function RocketPerformancePanel({ performance, onOpenRocketLaunch }) {
  const { metrics, readiness } = performance;
  const twrPercent = Math.min(100, Math.round((metrics.twr / 2.5) * 100));

  const twrBarGradient =
    metrics.twr >= 1.15
      ? 'linear-gradient(90deg, #22d3ee, #4ade80)'
      : metrics.twr > 1
        ? 'linear-gradient(90deg, #fb923c, #fde047)'
        : 'linear-gradient(90deg, #fb7185, #f97316)';

  const StatusIcon =
    readiness.statusTone === 'ready'
      ? CheckCircle2
      : readiness.statusTone === 'warning'
        ? AlertTriangle
        : XCircle;

  return (
    <section className="rocket-perf-section" aria-label="Rocket performance and launch readiness">
      <article className="rocket-perf-card">
        <div className="perf-eyebrow">
          <Gauge size={13} aria-hidden="true" />
          <span>SI Performance Estimator</span>
        </div>
        <h2 className="perf-title">Mass, Thrust & Liftoff Power</h2>

        <div className="perf-stats-grid">
          <div className="perf-stat-box">
            <span className="perf-stat-label">Dry Mass</span>
            <span className="perf-stat-val">
              {Math.round(metrics.dryMassKg).toLocaleString()} kg
            </span>
            <span className="perf-stat-sub">Frame + engines</span>
          </div>

          <div className="perf-stat-box">
            <span className="perf-stat-label">Fuel Mass</span>
            <span className="perf-stat-val">
              {Math.round(metrics.fuelMassKg).toLocaleString()} kg
            </span>
            <span className="perf-stat-sub">
              {(metrics.fuelFraction * 100).toFixed(1)}% of total
            </span>
          </div>

          <div className="perf-stat-box">
            <span className="perf-stat-label">Payload Mass</span>
            <span className="perf-stat-val">
              {Math.round(metrics.payloadMassKg).toLocaleString()} kg
            </span>
            <span className="perf-stat-sub">Satellite / cargo</span>
          </div>

          <div className="perf-stat-box">
            <span className="perf-stat-label">Total Initial Mass</span>
            <span className="perf-stat-val">
              {Math.round(metrics.totalMassKg).toLocaleString()} kg
            </span>
            <span className="perf-stat-sub">
              Weight: {Math.round(metrics.weightN).toLocaleString()} N
            </span>
          </div>

          <div className="perf-stat-box">
            <span className="perf-stat-label">Total Thrust</span>
            <span className="perf-stat-val">
              {Math.round(metrics.engineThrustKn).toLocaleString()} kN
            </span>
            <span className="perf-stat-sub">
              {Math.round(metrics.totalThrustN).toLocaleString()} N
            </span>
          </div>

          <div className="perf-stat-box">
            <span className="perf-stat-label">Gravity Used</span>
            <span className="perf-stat-val">{metrics.gravityMs2.toFixed(2)} m/s²</span>
            <span className="perf-stat-sub">Earth surface g</span>
          </div>
        </div>

        <div className="twr-panel">
          <div className="twr-top">
            <div>
              <div className="perf-stat-label">Thrust-to-Weight Ratio (TWR)</div>
              <div className="twr-formula">
                TWR = Thrust / (Mass × g) = {Math.round(metrics.totalThrustN).toLocaleString()} / (
                {Math.round(metrics.totalMassKg).toLocaleString()} × 9.81)
              </div>
            </div>
            <div className="twr-value">{metrics.twr.toFixed(2)}</div>
          </div>

          <div className="twr-bar-track" aria-hidden="true">
            <div
              className="twr-bar-fill"
              style={{ width: `${twrPercent}%`, background: twrBarGradient }}
            />
            <div className="twr-threshold-marker" title="TWR = 1.0 threshold" />
          </div>

          <p className="twr-explainer">
            {metrics.twr < 1
              ? 'TWR below 1.0: thrust is insufficient to overcome Earth’s gravity at liftoff.'
              : 'TWR above 1.0: thrust exceeds weight, although this alone does not guarantee a successful launch without enough fuel and safe payload capacity.'}
          </p>
        </div>
      </article>

      <article className="rocket-readiness-card" aria-live="polite">
        <div className="perf-eyebrow">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>Pre-Flight Readiness</span>
        </div>
        <h2 className="perf-title">Launch Readiness Check</h2>

        <div className={`readiness-status-banner tone-${readiness.statusTone}`}>
          <StatusIcon size={24} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{readiness.status}</span>
        </div>

        <p className="readiness-explanation">{readiness.explanation}</p>

        <ul className="readiness-checks-list">
          {readiness.checks.map((check) => (
            <li key={check.id} className="readiness-check-item">
              {check.passed ? (
                <CheckCircle2 size={17} color="#4ade80" style={{ flexShrink: 0 }} aria-hidden="true" />
              ) : (
                <XCircle size={17} color="#fb7185" style={{ flexShrink: 0 }} aria-hidden="true" />
              )}
              <span>{check.label}</span>
            </li>
          ))}
        </ul>

        <p className="readiness-note">
          Readiness checks combine structural payload limits, tank sizing, propellant mass ratio (≥ 20%), and liftoff TWR (≥ 1.15).
        </p>

        {onOpenRocketLaunch && (
          <button
            type="button"
            className="btn-launch-simulator perf-launch-cta"
            onClick={onOpenRocketLaunch}
          >
            <Rocket size={16} aria-hidden="true" />
            <span>Launch Simulator</span>
          </button>
        )}
      </article>
    </section>
  );
}

