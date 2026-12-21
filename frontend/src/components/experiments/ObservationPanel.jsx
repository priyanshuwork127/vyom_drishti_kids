import { useState } from 'react';
import { Lightbulb, Send, Trash2 } from 'lucide-react';

export default function ObservationPanel({
  experimentId,
  experimentTitle,
  summary,
  observations = [],
  onAddObservation,
  onDeleteObservation,
}) {
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const expObservations = observations.filter((obs) => obs.experimentId === experimentId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!note.trim()) {
      setErrorMsg('Write what you noticed before saving your observation.');
      return;
    }
    const ok = await onAddObservation({
      experimentId,
      experimentTitle,
      whatChanged: summary?.whatChanged || '',
      whatHappened: summary?.whatHappened || '',
      note: note.trim(),
    });
    if (ok) {
      setNote('');
      setErrorMsg('');
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2200);
    }
  };

  return (
    <section className="exp-panel" aria-label="What did you discover observation panel">
      <h2 className="exp-panel-title">
        <Lightbulb size={18} color="#fde047" aria-hidden="true" />
        <span>What Did You Discover?</span>
      </h2>
      <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: 0 }}>
        Write your own space scientist note. Your saved observations stay with your account.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor={`obs-note-${experimentId}`} className="sr-only">
          Your discovery note
        </label>
        <textarea
          id={`obs-note-${experimentId}`}
          className="exp-textarea"
          placeholder="Example: When I doubled the planet's mass, the astronaut weighed twice as much!"
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
        />
        {errorMsg && (
          <p style={{ color: '#fda4af', fontSize: '0.85rem', margin: '0.4rem 0 0' }}>{errorMsg}</p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.7rem' }}>
          <button type="submit" className="exp-primary-btn">
            <Send size={15} aria-hidden="true" />
            <span>Save Discovery</span>
          </button>
          {savedFeedback && (
            <span style={{ color: '#6ee7b7', fontWeight: 700, fontSize: '0.88rem' }}>
              Discovery saved!
            </span>
          )}
        </div>
      </form>

      {expObservations.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <strong style={{ fontSize: '0.86rem', color: '#bae6fd' }}>
            Your Saved Observations ({expObservations.length})
          </strong>
          {expObservations.map((obs) => (
            <div key={obs.id} className="exp-obs-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{ color: '#f8fafc', fontSize: '0.92rem' }}>{obs.note}</span>
                {onDeleteObservation && (
                  <button
                    type="button"
                    onClick={() => onDeleteObservation(obs.id)}
                    aria-label="Delete observation"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
              {obs.whatChanged && (
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
                  Setup: {obs.whatChanged} • {obs.createdAt}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

