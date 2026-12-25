import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Flame,
  Fuel,
  Gauge,
  Package,
  Play,
  Rocket,
  Scale,
  ShieldCheck,
  Weight,
  XCircle,
} from 'lucide-react';
import { ROCKET_COLORS } from '../../data/rocketsData';

export default function MyRocketPanel({
  assembly,
  performance,
  checks,
  readinessStatus,
  onRename,
  onChangeColor,
  onOpenRocketLaunch,
}) {
  const [isRenaming, setIsRenaming] = useState(false);
  const { metrics } = performance;

  const statusTone =
    readinessStatus.level === 'ready'
      ? 'is-ready'
      : readinessStatus.level === 'warning'
        ? 'is-warning'
        : 'is-incomplete';

  return (
    <aside className="rb-panel rb-myrocket-panel" aria-label="My Rocket Engineering Panel">
      <div className="rb-panel-head">
        <div className="rb-panel-title">
          <Rocket size={18} color="#ffc857" aria-hidden="true" />
          <span>My Rocket</span>
        </div>
        <button
          type="button"
          className="rb-tool-btn"
          onClick={() => setIsRenaming((v) => !v)}
          title="Rename rocket"
          aria-label="Rename rocket"
        >
          <Edit3 size={14} />
        </button>
      </div>

      {/* Name + Color Swatches */}
      <div className="rb-name-box">
        {isRenaming ? (
          <input
            type="text"
            maxLength={30}
            className="rb-name-input"
            value={assembly.name}
            onChange={(e) => onRename(e.target.value)}
            onBlur={() => setIsRenaming(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setIsRenaming(false);
            }}
            autoFocus
            aria-label="Rocket name"
          />
        ) : (
          <div className="rb-name-display" onClick={() => setIsRenaming(true)}>
            {assembly.name || 'Unnamed Rocket'}
          </div>
        )}

        <div className="rb-color-row" aria-label="Rocket color">
          {ROCKET_COLORS.slice(0, 6).map((c) => (
            <button
              key={c.hex}
              type="button"
              className={`rb-color-dot ${
                String(assembly.color).toLowerCase() === c.hex.toLowerCase() ? 'is-active' : ''
              }`}
              style={{ backgroundColor: c.hex }}
              onClick={() => onChangeColor(c.hex)}
              aria-label={`Set color ${c.name}`}
            />
          ))}
        </div>
      </div>

      {/* 6 Performance Cards */}
      <div className="rb-metrics-grid">
        <div className="rb-metric-card">
          <Weight size={15} color="#38bdf8" aria-hidden="true" />
          <div>
            <span className="rb-metric-label">Dry Mass</span>
            <strong className="rb-metric-val">
              {Math.round(metrics.dryMassKg).toLocaleString()} kg
            </strong>
          </div>
        </div>

        <div className="rb-metric-card">
          <Fuel size={15} color="#4de1d2" aria-hidden="true" />
          <div>
            <span className="rb-metric-label">Fuel Mass</span>
            <strong className="rb-metric-val">
              {Math.round(metrics.fuelMassKg).toLocaleString()} kg
            </strong>
          </div>
        </div>

        <div className="rb-metric-card">
          <Package size={15} color="#c084fc" aria-hidden="true" />
          <div>
            <span className="rb-metric-label">Payload Mass</span>
            <strong className="rb-metric-val">
              {Math.round(metrics.payloadMassKg).toLocaleString()} kg
            </strong>
          </div>
        </div>

        <div className="rb-metric-card">
          <Scale size={15} color="#93c5fd" aria-hidden="true" />
          <div>
            <span className="rb-metric-label">Total Mass</span>
            <strong className="rb-metric-val">
              {Math.round(metrics.totalMassKg).toLocaleString()} kg
            </strong>
          </div>
        </div>

        <div className="rb-metric-card">
          <Flame size={15} color="#fb923c" aria-hidden="true" />
          <div>
            <span className="rb-metric-label">Total Thrust</span>
            <strong className="rb-metric-val">
              {Math.round(metrics.engineThrustKn).toLocaleString()} kN
            </strong>
          </div>
        </div>

        <div className="rb-metric-card">
          <Gauge size={15} color="#ffc857" aria-hidden="true" />
          <div>
            <span className="rb-metric-label">TWR</span>
            <strong className="rb-metric-val" style={{ color: '#ffc857' }}>
              {metrics.twr.toFixed(2)}
            </strong>
          </div>
        </div>
      </div>

      {/* Launch Readiness */}
      <div className="rb-readiness-box">
        <div className="rb-readiness-head">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800 }}>
            <ShieldCheck size={16} color="#4de1d2" aria-hidden="true" />
            <span>Launch Readiness</span>
          </span>
          <span className={`rb-status-pill ${statusTone}`}>{readinessStatus.label}</span>
        </div>

        <ul className="rb-checks-list">
          {checks.map((chk) => (
            <li key={chk.id} className="rb-check-row">
              {chk.passed ? (
                <CheckCircle2 size={14} color="#4ade80" aria-hidden="true" />
              ) : readinessStatus.level === 'warning' ? (
                <AlertTriangle size={14} color="#ffc857" aria-hidden="true" />
              ) : (
                <XCircle size={14} color="#fb7185" aria-hidden="true" />
              )}
              <span>{chk.label}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Prominent Launch Simulator CTA */}
      <button
        type="button"
        className="rb-launch-btn"
        disabled={!readinessStatus.canLaunch}
        onClick={onOpenRocketLaunch}
        title={
          readinessStatus.canLaunch
            ? 'Launch your assembled rocket!'
            : readinessStatus.reason
        }
      >
        <Play size={18} fill="currentColor" aria-hidden="true" />
        <span>Launch Simulator</span>
      </button>
    </aside>
  );
}

