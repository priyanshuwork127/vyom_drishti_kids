import { useEffect, useRef } from 'react';
import { CheckCircle2, Lightbulb, Rocket, Sparkles, X } from 'lucide-react';
import { LabIllustration } from './CosmicIllustrations';
import './LabPreviewModal.css';

export default function LabPreviewModal({ lab, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!lab) return undefined;

    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [lab, onClose]);

  if (!lab) return null;

  return (
    <div
      className="lab-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-modal-title"
      onClick={onClose}
    >
      <div className="lab-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeButtonRef}
          type="button"
          className="lab-modal-close"
          onClick={onClose}
          aria-label="Close lab preview"
        >
          <X size={20} />
        </button>

        <div className="lab-modal-header">
          <LabIllustration type={lab.illustration} size={72} />
          <div>
            <div className="lab-modal-badge">
              <Sparkles size={13} aria-hidden="true" />
              <span>Lab Preview • Launching Soon</span>
            </div>
            <h3 id="lab-modal-title" className="lab-modal-title">
              {lab.title}
            </h3>
          </div>
        </div>

        <p className="lab-modal-desc">{lab.description}</p>

        <div className="lab-modal-fact">
          <Lightbulb size={20} color="#fde047" style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{lab.previewFact}</span>
        </div>

        <h4 className="lab-modal-list-title">Inside this lab you will:</h4>
        <ul className="lab-modal-list">
          {lab.previewActivities.map((activity) => (
            <li key={activity}>
              <CheckCircle2 size={16} color="#22d3ee" style={{ flexShrink: 0 }} aria-hidden="true" />
              <span>{activity}</span>
            </li>
          ))}
        </ul>

        <div className="lab-modal-footer">
          <button type="button" className="lab-modal-btn" onClick={onClose}>
            <Rocket size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}

