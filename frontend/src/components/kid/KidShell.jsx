import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  FlaskConical,
  Globe,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Orbit,
  Rocket,
  Satellite,
  Search,
  Target,
  X,
} from 'lucide-react';
import { CosmicEyeLogo } from '../CosmicIllustrations';
import './KidTheme.css';

const QUICK_SEARCH_ITEMS = [
  { id: 'planet-lab', label: 'Planet Lab', tag: 'Lab' },
  { id: 'satellite-lab', label: 'Satellite Lab', tag: 'Lab' },
  { id: 'rocket-builder', label: 'Rocket Builder', tag: 'Lab' },
  { id: 'solar-playground', label: 'Solar Playground', tag: 'Lab' },
  { id: 'experiments', label: 'Experiment Lab', tag: 'Lab' },
  { id: 'learn', label: 'Space Academy (Learn)', tag: 'Learn' },
  { id: 'missions', label: 'My Missions', tag: 'Progress' },
  { id: 'badges', label: 'My Badges', tag: 'Rewards' },
  { id: 'journey', label: 'My Journey & Profile', tag: 'Profile' },
  { id: 'feedback', label: 'Tell Us What You Want', tag: 'Feedback' },
];

export default function KidShell({
  user,
  activeSection,
  onSelectSection,
  onOpenLab,
  onLogout,
  kidLevelLabel = 'Level 3',
  children,
}) {
  const [labsOpen, setLabsOpen] = useState(
    ['planet-lab', 'satellite-lab', 'rocket-builder', 'rocket-launch', 'solar-playground', 'experiments'].includes(
      activeSection
    )
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return QUICK_SEARCH_ITEMS.filter(
      (item) => item.label.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
    onSelectSection(sectionId);
  };

  const handleLabClick = (labId) => {
    setMobileMenuOpen(false);
    onOpenLab(labId);
  };

  const isLabActive = [
    'planet-lab',
    'satellite-lab',
    'rocket-builder',
    'rocket-launch',
    'solar-playground',
    'experiments',
  ].includes(activeSection);

  const displayName = user?.name || 'Space Cadet';

  return (
    <div className="kid-shell">
      <div className="kid-starfield" aria-hidden="true" />
      <div className="kid-shooting-star" aria-hidden="true" />

      {/* Mobile Backdrop */}
      <div
        className={`kid-sidebar-backdrop ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Left Sidebar matching reference */}
      <aside className={`kid-sidebar ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Kid navigation">
        <button
          type="button"
          className="kid-brand-btn"
          onClick={() => handleNavClick('home')}
        >
          <CosmicEyeLogo size={46} />
          <span className="kid-brand-title">Vyom Drishti</span>
          <span className="kid-brand-tagline">Your Space. Your Experiments.</span>
        </button>

        <nav className="kid-nav-list">
          <button
            type="button"
            className={`kid-nav-item ${activeSection === 'home' ? 'is-active' : ''}`}
            onClick={() => handleNavClick('home')}
          >
            <span className="kid-nav-item-left">
              <Home size={19} aria-hidden="true" />
              <span>Home</span>
            </span>
          </button>

          <div>
            <button
              type="button"
              className={`kid-nav-item ${isLabActive ? 'is-active' : ''}`}
              onClick={() => setLabsOpen((open) => !open)}
              aria-expanded={labsOpen}
            >
              <span className="kid-nav-item-left">
                <FlaskConical size={19} aria-hidden="true" />
                <span>Labs</span>
              </span>
              <ChevronDown
                size={16}
                style={{
                  transform: labsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.18s ease',
                }}
                aria-hidden="true"
              />
            </button>

            {labsOpen && (
              <div className="kid-nav-sublist">
                <button
                  type="button"
                  className={`kid-nav-subitem ${activeSection === 'planet-lab' ? 'is-active' : ''}`}
                  onClick={() => handleLabClick('planet-lab')}
                >
                  <Globe size={15} color="#a78bfa" aria-hidden="true" />
                  <span>Planet Lab</span>
                </button>
                <button
                  type="button"
                  className={`kid-nav-subitem ${activeSection === 'satellite-lab' ? 'is-active' : ''}`}
                  onClick={() => handleLabClick('satellite-lab')}
                >
                  <Satellite size={15} color="#38bdf8" aria-hidden="true" />
                  <span>Satellite Lab</span>
                </button>
                <button
                  type="button"
                  className={`kid-nav-subitem ${
                    activeSection === 'rocket-builder' || activeSection === 'rocket-launch'
                      ? 'is-active'
                      : ''
                  }`}
                  onClick={() => handleLabClick('rocket-builder')}
                >
                  <Rocket size={15} color="#ffc857" aria-hidden="true" />
                  <span>Rocket Builder</span>
                </button>
                <button
                  type="button"
                  className={`kid-nav-subitem ${activeSection === 'solar-playground' ? 'is-active' : ''}`}
                  onClick={() => handleLabClick('solar-playground')}
                >
                  <Orbit size={15} color="#4de1d2" aria-hidden="true" />
                  <span>Solar Playground</span>
                </button>
                <button
                  type="button"
                  className={`kid-nav-subitem ${activeSection === 'experiments' ? 'is-active' : ''}`}
                  onClick={() => handleLabClick('experiments')}
                >
                  <FlaskConical size={15} color="#67e8f9" aria-hidden="true" />
                  <span>Experiment Lab</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`kid-nav-item ${activeSection === 'learn' ? 'is-active' : ''}`}
            onClick={() => handleNavClick('learn')}
          >
            <span className="kid-nav-item-left">
              <BookOpen size={19} aria-hidden="true" />
              <span>Learn</span>
            </span>
          </button>

          <button
            type="button"
            className={`kid-nav-item ${activeSection === 'missions' ? 'is-active' : ''}`}
            onClick={() => handleNavClick('missions')}
          >
            <span className="kid-nav-item-left">
              <Target size={19} color={activeSection === 'missions' ? '#ffffff' : '#c084fc'} aria-hidden="true" />
              <span>Missions</span>
            </span>
          </button>

          <button
            type="button"
            className={`kid-nav-item ${activeSection === 'badges' ? 'is-active' : ''}`}
            onClick={() => handleNavClick('badges')}
          >
            <span className="kid-nav-item-left">
              <Award size={19} color={activeSection === 'badges' ? '#ffffff' : '#ffc857'} aria-hidden="true" />
              <span>Badges</span>
            </span>
          </button>

          <button
            type="button"
            className={`kid-nav-item ${activeSection === 'journey' ? 'is-active' : ''}`}
            onClick={() => handleNavClick('journey')}
          >
            <span className="kid-nav-item-left">
              <BarChart3 size={19} color={activeSection === 'journey' ? '#ffffff' : '#4de1d2'} aria-hidden="true" />
              <span>My Journey</span>
            </span>
          </button>
        </nav>

        {/* Decorative bottom satellite + Earth arc */}
        <div className="kid-sidebar-deco" aria-hidden="true">
          <div className="kid-sidebar-sat">
            <svg viewBox="0 0 80 54" width="68" height="46">
              <g transform="rotate(-18 40 27)">
                <rect x="8" y="18" width="22" height="16" rx="2" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.5" />
                <rect x="50" y="18" width="22" height="16" rx="2" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.5" />
                <rect x="31" y="16" width="18" height="20" rx="4" fill="#e2e8f0" />
                <circle cx="40" cy="26" r="4" fill="#7865f8" />
                <line x1="15" y1="18" x2="15" y2="34" stroke="#0c4a6e" strokeWidth="1" />
                <line x1="23" y1="18" x2="23" y2="34" stroke="#0c4a6e" strokeWidth="1" />
                <line x1="57" y1="18" x2="57" y2="34" stroke="#0c4a6e" strokeWidth="1" />
                <line x1="65" y1="18" x2="65" y2="34" stroke="#0c4a6e" strokeWidth="1" />
              </g>
            </svg>
          </div>
          <svg viewBox="0 0 220 56" width="100%" height="50" style={{ display: 'block', marginTop: 4 }}>
            <defs>
              <radialGradient id="sidebarEarthArc" cx="50%" cy="110%" r="85%">
                <stop offset="0%" stopColor="#4de1d2" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#090f26" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="110" cy="64" rx="120" ry="52" fill="url(#sidebarEarthArc)" />
          </svg>
        </div>
      </aside>

      {/* Main Column */}
      <div className="kid-main-col">
        <header className="kid-topbar">
          <button
            type="button"
            className="kid-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="kid-search-box">
            <Search size={16} color="#aab9d0" aria-hidden="true" />
            <input
              type="search"
              className="kid-search-input"
              placeholder="Search in Vyom Drishti..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              aria-label="Search in Vyom Drishti"
            />
            {searchFocused && searchMatches.length > 0 && (
              <div className="kid-search-results">
                {searchMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="kid-search-result-btn"
                    onMouseDown={() => {
                      setSearchQuery('');
                      handleNavClick(item.id);
                    }}
                  >
                    <span>{item.label}</span>
                    <span style={{ fontSize: '0.72rem', color: '#38bdf8' }}>{item.tag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="kid-bell-wrap">
            <button
              type="button"
              className="kid-bell-btn"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell size={18} aria-hidden="true" />
              <span className="kid-bell-dot" aria-hidden="true" />
            </button>

            {notifOpen && (
              <div className="kid-dropdown-menu" style={{ minWidth: 240 }}>
                <div style={{ padding: '0.45rem 0.65rem', fontWeight: 700, fontSize: '0.84rem', color: '#ffc857' }}>
                  Space Alerts
                </div>
                <button
                  type="button"
                  className="kid-dropdown-item"
                  onClick={() => handleNavClick('missions')}
                >
                  <Target size={15} color="#c084fc" />
                  <span>Continue your active mission</span>
                </button>
                <button
                  type="button"
                  className="kid-dropdown-item"
                  onClick={() => handleNavClick('feedback')}
                >
                  <MessageSquare size={15} color="#38bdf8" />
                  <span>Share an idea with us</span>
                </button>
              </div>
            )}
          </div>

          <div className="kid-profile-wrap">
            <button
              type="button"
              className="kid-profile-btn"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
              aria-expanded={profileOpen}
            >
              <div className="kid-profile-avatar">
                <img src="/assets/kid-astronaut-moon.jpg" alt={displayName} />
              </div>
              <div className="kid-profile-meta">
                <span className="kid-profile-name">{displayName}</span>
                <span className="kid-profile-level">
                  {kidLevelLabel} <ChevronDown size={12} aria-hidden="true" />
                </span>
              </div>
            </button>

            {profileOpen && (
              <div className="kid-dropdown-menu">
                <button
                  type="button"
                  className="kid-dropdown-item"
                  onClick={() => handleNavClick('journey')}
                >
                  <BarChart3 size={16} color="#4de1d2" />
                  <span>My Journey &amp; Profile</span>
                </button>
                <button
                  type="button"
                  className="kid-dropdown-item"
                  onClick={() => handleNavClick('feedback')}
                >
                  <MessageSquare size={16} color="#38bdf8" />
                  <span>Tell Us What You Want</span>
                </button>
                <button
                  type="button"
                  className="kid-dropdown-item is-danger"
                  onClick={onLogout}
                >
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="kid-page-content" tabIndex={-1}>
          {children}
        </main>

        <div className="kid-horizon-bar" aria-hidden="true" />
      </div>
    </div>
  );
}

