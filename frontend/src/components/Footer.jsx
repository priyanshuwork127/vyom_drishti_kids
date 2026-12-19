import { Sparkles } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../data/homeData';
import { CosmicEyeLogo } from './CosmicIllustrations';
import './Footer.css';

export default function Footer({ onNavigate, onJumpToSection }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <CosmicEyeLogo size={48} />
            <div>
              <div className="footer-brand-name">{BRAND.name}</div>
              <div className="footer-tagline-pill">
                <Sparkles size={14} color="#facc15" aria-hidden="true" />
                <span>{BRAND.footerTagline}</span>
              </div>
            </div>
          </div>

          <div className="footer-links" aria-label="Footer quick links">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="footer-link-btn"
                onClick={() => onNavigate(item)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => onJumpToSection('missions')}
            >
              Missions
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => onJumpToSection('badges')}
            >
              Badges
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{BRAND.tagline}</span>
          <span>Made for curious young space explorers.</span>
        </div>
      </div>
    </footer>
  );
}

