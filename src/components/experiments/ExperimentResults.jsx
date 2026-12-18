import { Sparkles } from 'lucide-react';

export default function ExperimentResults({ summary }) {
  if (!summary) return null;

  return (
    <section className="exp-panel" aria-label="Experiment results and explanation">
      <h2 className="exp-panel-title">
        <Sparkles size={18} color="#facc15" aria-hidden="true" />
        <span>Experiment Results &amp; Science</span>
      </h2>

      <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '0.9rem' }}>
        <div>
          <strong style={{ color: '#67e8f9', fontSize: '0.86rem' }}>What you changed:</strong>
          <p style={{ margin: '0.2rem 0 0', color: '#e2e8f0', fontSize: '0.93rem' }}>
            {summary.whatChanged}
          </p>
        </div>

        <div>
          <strong style={{ color: '#fde047', fontSize: '0.86rem' }}>What happened:</strong>
          <p style={{ margin: '0.2rem 0 0', color: '#e2e8f0', fontSize: '0.93rem' }}>
            {summary.whatHappened}
          </p>
        </div>

        <div>
          <strong style={{ color: '#6ee7b7', fontSize: '0.86rem' }}>Why this happens:</strong>
          <p style={{ margin: '0.2rem 0 0', color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.55 }}>
            {summary.explanation}
          </p>
        </div>
      </div>

      {Array.isArray(summary.measurements) && summary.measurements.length > 0 && (
        <div className="exp-metrics-grid">
          {summary.measurements.map((m) => (
            <div key={m.label} className="exp-metric-box">
              <span className="exp-metric-label">{m.label}</span>
              <span className="exp-metric-value">{m.value}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

