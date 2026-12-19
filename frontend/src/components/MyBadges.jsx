import { useState } from 'react';
import { Award, Lock, Sparkles, Star } from 'lucide-react';
import { BADGES_DATA } from '../data/homeData';
import { BadgeIllustration } from './CosmicIllustrations';
import './MyBadges.css';

export default function MyBadges() {
  const [selectedBadge, setSelectedBadge] = useState(null);

  return (
    <section id="badges" className="badges-section" aria-labelledby="badges-heading">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Award size={14} aria-hidden="true" />
            <span>My Badges</span>
          </div>
          <h2 id="badges-heading" className="section-title">
            Your Cosmic Trophy Shelf
          </h2>
          <p className="section-subtitle">
            Every mission and experiment brings you closer to shiny new space explorer badges!
          </p>
        </div>

        <div className="badges-grid">
          {BADGES_DATA.map((badge) => {
            const isSelected = selectedBadge?.id === badge.id;

            return (
              <article
                key={badge.id}
                className={`badge-card ${badge.earned ? 'is-earned' : 'is-locked'} ${
                  isSelected ? 'is-selected' : ''
                }`}
              >
                <div className="badge-medal-wrap">
                  <BadgeIllustration iconType={badge.iconType} earned={badge.earned} />
                </div>

                <h3 className="badge-title">{badge.title}</h3>
                <p className="badge-subtitle">{badge.subtitle}</p>

                <button
                  type="button"
                  className={`badge-status-btn ${badge.earned ? 'is-earned' : 'is-locked'}`}
                  onClick={() =>
                    setSelectedBadge((prev) => (prev?.id === badge.id ? null : badge))
                  }
                  aria-pressed={isSelected}
                  aria-label={`${badge.title} — ${badge.status}. ${badge.subtitle}`}
                >
                  {badge.earned ? (
                    <>
                      <Star size={14} fill="#facc15" color="#facc15" aria-hidden="true" />
                      <span>{badge.status}</span>
                    </>
                  ) : (
                    <>
                      <Lock size={14} aria-hidden="true" />
                      <span>{badge.status}</span>
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>

        {selectedBadge && (
          <div className="badge-toast" role="status" aria-live="polite">
            <Sparkles size={17} color="#facc15" aria-hidden="true" />
            <span>
              {selectedBadge.earned
                ? `Awesome job! You earned the ${selectedBadge.title} badge!`
                : `Keep going! ${selectedBadge.subtitle} to unlock ${selectedBadge.title}.`}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

