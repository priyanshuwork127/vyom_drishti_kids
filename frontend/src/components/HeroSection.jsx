import { Compass, Orbit, Rocket, Sparkles, Stars } from 'lucide-react';
import { BRAND } from '../data/homeData';
import { HeroSpaceScene } from './CosmicIllustrations';
import './HeroSection.css';

export default function HeroSection({ onStartExploring, onDiscoverSpace }) {
  return (
    <section id="hero" className="hero-section" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-card">
          <div className="hero-stars" aria-hidden="true">
            <span className="hero-star hero-star--1" />
            <span className="hero-star hero-star--2" />
            <span className="hero-star hero-star--3" />
            <span className="hero-star hero-star--4" />
            <span className="hero-star hero-star--5" />
          </div>

          <div className="hero-content">
            <div className="hero-tagline-pill">
              <Sparkles size={16} color="#fde047" aria-hidden="true" />
              <span>{BRAND.tagline}</span>
            </div>

            <h1 id="hero-heading" className="hero-heading">
              Hello, <span className="hero-heading-highlight">Space Explorer!</span>
            </h1>

            <p className="hero-subtitle">
              Ready to discover the wonders of our universe?
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn-hero-primary"
                onClick={onStartExploring}
              >
                <Rocket size={20} aria-hidden="true" />
                <span>Start Exploring</span>
              </button>

              <button
                type="button"
                className="btn-hero-secondary"
                onClick={onDiscoverSpace}
              >
                <Compass size={20} aria-hidden="true" />
                <span>Discover Space</span>
              </button>
            </div>

            <div className="hero-mini-highlights" aria-label="Platform highlights">
              <span className="hero-chip">
                <Orbit size={15} color="#22d3ee" aria-hidden="true" />
                4 Interactive Labs
              </span>
              <span className="hero-chip">
                <Stars size={15} color="#facc15" aria-hidden="true" />
                Fun Space Missions
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <HeroSpaceScene />
          </div>
        </div>
      </div>
    </section>
  );
}

