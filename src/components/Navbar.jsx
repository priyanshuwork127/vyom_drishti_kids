import { useEffect, useState } from 'react';
import {
  BookOpen,
  FlaskConical,
  Globe,
  Home,
  Menu,
  Satellite,
  Star,
  X,
} from 'lucide-react';
import { BRAND, EXPLORER_PROFILE, NAV_LINKS } from '../data/homeData';
import { AvatarIllustration, CosmicEyeLogo } from './CosmicIllustrations';
import './Navbar.css';

const NAV_ICONS = {
  home: Home,
  globe: Globe,
  satellite: Satellite,
  flask: FlaskConical,
  book: BookOpen,
};

export default function Navbar({
  activeNavId,
  onNavigate,
  onOpenBadges,
  authUser,
  onOpenAuth,
  onOpenDashboard,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (item) => {
    setMobileOpen(false);
    onNavigate(item);
  };

  const handleProfileClick = () => {
    setMobileOpen(false);
    onOpenBadges();
  };

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <div className="navbar-inner">
          <button
            type="button"
            className="navbar-brand"
            onClick={() => handleLinkClick(NAV_LINKS[0])}
            aria-label={`${BRAND.name} Home`}
          >
            <CosmicEyeLogo size={46} />
            <div className="navbar-brand-text">
              <span className="navbar-title">{BRAND.name}</span>
              <span className="navbar-tagline-mini">{BRAND.tagline}</span>
            </div>
          </button>

          <nav className="navbar-links" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const Icon = NAV_ICONS[item.iconName] || Home;
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleLinkClick(item)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="navbar-actions">
            {authUser ? (
              <>
                <button
                  type="button"
                  className="profile-pill"
                  onClick={onOpenDashboard}
                  title="Open My Dashboard"
                >
                  <AvatarIllustration size={34} />
                  <div className="profile-meta">
                    <span className="profile-name">{authUser.name}</span>
                    <span className="profile-badges-count">
                      {authUser.role === 'admin' ? 'Admin Control' : 'Kid Dashboard'}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  className="nav-link-btn"
                  onClick={onLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="profile-pill"
                  onClick={handleProfileClick}
                  title="View My Badges"
                  aria-label="Space Explorer profile and badges"
                >
                  <AvatarIllustration size={36} />
                  <div className="profile-meta">
                    <span className="profile-name">{EXPLORER_PROFILE.greeting}</span>
                    <span className="profile-badges-count">
                      <Star size={12} fill="#facc15" color="#facc15" aria-hidden="true" />
                      {EXPLORER_PROFILE.badgeCount} Badges Earned
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  className="nav-link-btn is-active"
                  onClick={onOpenAuth}
                >
                  Login
                </button>
              </>
            )}

            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav-drawer"
          className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}
          aria-label="Mobile Navigation"
        >
          {NAV_LINKS.map((item) => {
            const Icon = NAV_ICONS[item.iconName] || Home;
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleLinkClick(item)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
