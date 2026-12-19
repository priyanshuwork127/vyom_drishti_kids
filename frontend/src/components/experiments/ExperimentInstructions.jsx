import { ClipboardList } from 'lucide-react';

export default function ExperimentInstructions({ objective, instructions = [] }) {
  return (
    <section className="exp-panel" aria-label="Experiment instructions">
      <h2 className="exp-panel-title">
        <ClipboardList size={18} color="#22d3ee" aria-hidden="true" />
        <span>How to Experiment</span>
      </h2>
      {objective && (
        <p style={{ color: '#bae6fd', fontSize: '0.93rem', marginTop: 0, marginBottom: '0.75rem' }}>
          <strong>Goal:</strong> {objective}
        </p>
      )}
      <ol className="exp-instructions-list">
        {instructions.map((step, index) => (
          <li key={`${index}-${step.slice(0, 12)}`}>{step}</li>
        ))}
      </ol>
    </section>
  );
}

