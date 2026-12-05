import { ArrowRight, Sparkles } from 'lucide-react';
import { LABS_DATA } from '../data/homeData';
import { LabIllustration } from './CosmicIllustrations';
import './ExplorationLabs.css';

export default function ExplorationLabs({ onSelectLab }) {
  return (
    <section id="labs" className="labs-section" aria-labelledby="labs-heading">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            <span>Exploration Labs</span>
          </div>
          <h2 id="labs-heading" className="section-title">
            Choose Your Space Adventure
          </h2>
          <p className="section-subtitle">
            Pick a lab below to explore planets, follow satellites, try experiments, and uncover cosmic secrets!
          </p>
        </div>

        <div className="labs-grid">
          {LABS_DATA.map((lab) => (
            <article
              key={lab.id}
              className={`lab-card lab-card--${lab.theme}`}
            >
              <div className="lab-card-left">
                <div className="lab-illustration-wrap">
                  <LabIllustration type={lab.illustration} size={76} />
                </div>

                <div className="lab-text">
                  <h3 className="lab-title">{lab.title}</h3>
                  <p className="lab-description">{lab.description}</p>
                  <button
                    type="button"
                    className="lab-action-btn"
                    onClick={() => onSelectLab(lab)}
                  >
                    <span>{lab.buttonLabel}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

