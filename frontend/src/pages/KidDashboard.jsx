import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  FlaskConical,
  MessageSquare,
  Play,
  Rocket,
  Satellite,
  Star,
  Target,
} from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import './KidDashboard.css';

function PlanetLabRingedSvg() {
  return (
    <svg
      viewBox="0 0 220 180"
      style={{ width: '100%', height: '100%', display: 'block' }}
      role="img"
      aria-label="Glowing blue-green planet with neon purple rings"
    >
      <defs>
        <radialGradient id="plBgGrad" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1e124a" />
        </radialGradient>
        <radialGradient id="plGlobe" cx="34%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="48%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </radialGradient>
        <linearGradient id="plRing" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.2" />
          <stop offset="30%" stopColor="#a78bfa" />
          <stop offset="65%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#e879f9" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect width="220" height="180" fill="url(#plBgGrad)" />
      <circle cx="38" cy="36" r="2" fill="#fff" opacity="0.85" />
      <circle cx="182" cy="32" r="2.2" fill="#fde047" opacity="0.85" />
      <circle cx="188" cy="138" r="1.8" fill="#67e8f9" opacity="0.8" />
      <circle cx="42" cy="136" r="1.6" fill="#e879f9" opacity="0.7" />
      <ellipse
        cx="110"
        cy="92"
        rx="82"
        ry="24"
        transform="rotate(-18 110 92)"
        fill="none"
        stroke="url(#plRing)"
        strokeWidth="12"
        opacity="0.78"
      />
      <circle cx="110" cy="90" r="46" fill="url(#plGlobe)" />
      <path d="M84 74 C96 68, 108 78, 118 68 C128 58, 136 74, 128 84 C118 96, 98 86, 84 92 Z" fill="#34d399" opacity="0.6" />
      <path d="M98 110 C112 104, 128 114, 138 106 C132 124, 112 132, 98 122 Z" fill="#4de1d2" opacity="0.52" />
      <path
        d="M34 114 Q110 144 186 70"
        fill="none"
        stroke="url(#plRing)"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.88"
      />
      <circle cx="110" cy="90" r="47" fill="none" stroke="#a5f3fc" strokeWidth="1.5" opacity="0.55" />
    </svg>
  );
}

function DecoSaturnSvg() {
  return (
    <svg viewBox="0 0 140 90" width="112" height="72" aria-hidden="true">
      <defs>
        <radialGradient id="decoSatBody" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="48" rx="58" ry="15" transform="rotate(-16 70 48)" fill="none" stroke="#fcd34d" strokeWidth="5" opacity="0.68" />
      <circle cx="70" cy="45" r="24" fill="url(#decoSatBody)" />
      <path d="M22 61 Q70 76 118 35" fill="none" stroke="#fde68a" strokeWidth="4" opacity="0.72" />
    </svg>
  );
}

function DecoGalaxySvg() {
  return (
    <svg viewBox="0 0 140 140" width="132" height="132" aria-hidden="true">
      <defs>
        <radialGradient id="decoGalCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#c084fc" stopOpacity="0.75" />
          <stop offset="68%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#090f26" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="70" cy="70" r="64" fill="url(#decoGalCore)" />
      <ellipse cx="70" cy="70" rx="52" ry="18" transform="rotate(-24 70 70)" fill="none" stroke="#a78bfa" strokeWidth="2.5" opacity="0.55" />
      <ellipse cx="70" cy="70" rx="34" ry="12" transform="rotate(-24 70 70)" fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}

function BadgeIconForTitle(title = '', earned = false) {
  const t = title.toLowerCase();
  const color = earned ? '#ffc857' : '#94a3b8';
  if (t.includes('sat')) return <Satellite size={22} color={earned ? '#38bdf8' : color} aria-hidden="true" />;
  if (t.includes('rocket')) return <Rocket size={22} color={earned ? '#ff9a3c' : color} aria-hidden="true" />;
  if (t.includes('planet')) return <Compass size={22} color={earned ? '#c084fc' : color} aria-hidden="true" />;
  return <Award size={22} color={color} aria-hidden="true" />;
}

export default function KidDashboard({
  activeTab = 'home',
  onChangeTab,
  onOpenPlanetLab,
  onOpenSatelliteLab,
  onOpenSolarPlayground,
  onOpenRocketBuilder,
  onOpenLearn,
  onOpenExperiments,
}) {
  const [dashboard, setDashboard] = useState(null);
  const [knowledge, setKnowledge] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [badges, setBadges] = useState([]);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [dataError, setDataError] = useState('');
  const [tabLoading, setTabLoading] = useState(false);
  const [operationError, setOperationError] = useState('');
  const [operationLoading, setOperationLoading] = useState(false);
  const [operationMessage, setOperationMessage] = useState('');

  const [fbForm, setFbForm] = useState({
    category: 'New experiment',
    title: '',
    message: '',
    satisfactionRating: 5,
  });

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const data = await apiRequest('/api/kid/dashboard');
      setDashboard(data);
    } catch (error) {
      setDashboard(null);
      setDashboardError(error.message || 'Could not load your dashboard.');
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const loadKnowledge = useCallback(async () => {
    setTabLoading(true);
    setDataError('');
    try {
      const data = await apiRequest('/api/kid/content');
      setKnowledge(data.items || []);
    } catch (error) {
      setKnowledge([]);
      setDataError(error.message || 'Could not load published content.');
    } finally {
      setTabLoading(false);
    }
  }, []);

  const loadFeedback = useCallback(async () => {
    setTabLoading(true);
    setDataError('');
    try {
      const data = await apiRequest('/api/kid/feedback');
      setFeedbackList(data.items || []);
    } catch (error) {
      setFeedbackList([]);
      setDataError(error.message || 'Could not load your feedback.');
    } finally {
      setTabLoading(false);
    }
  }, []);

  const loadBadges = useCallback(async () => {
    setTabLoading(true);
    setDataError('');
    try {
      const data = await apiRequest('/api/kid/badges');
      setBadges(data.items || []);
    } catch (error) {
      setBadges([]);
      setDataError(error.message || 'Could not load your badges.');
    } finally {
      setTabLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    loadBadges();
  }, [loadDashboard, loadBadges]);

  useEffect(() => {
    if (activeTab === 'knowledge') loadKnowledge();
    if (activeTab === 'feedback') loadFeedback();
    if (activeTab === 'missions' || activeTab === 'badges') loadBadges();
  }, [activeTab, loadKnowledge, loadFeedback, loadBadges]);

  const handleAdvanceMission = async (missionId) => {
    setOperationLoading(true);
    setOperationError('');
    setOperationMessage('');
    try {
      const mission = dashboard?.missions?.find((item) => item._id === missionId);
      if (!mission?.isStarted) {
        await apiRequest(`/api/kid/missions/${missionId}/start`, { method: 'POST' });
      }
      await apiRequest(`/api/kid/missions/${missionId}/progress`, { method: 'POST' });
      await Promise.all([loadDashboard(), loadBadges()]);
      setOperationMessage('Mission progress saved!');
    } catch (error) {
      setOperationError(error.message || 'Could not save mission progress.');
    } finally {
      setOperationLoading(false);
    }
  };

  const handleStartMission = async (missionId) => {
    setOperationLoading(true);
    setOperationError('');
    setOperationMessage('');
    try {
      await apiRequest(`/api/kid/missions/${missionId}/start`, { method: 'POST' });
      await loadDashboard();
      setOperationMessage('Mission started! Your progress is saved.');
    } catch (error) {
      setOperationError(error.message || 'Could not start this mission.');
    } finally {
      setOperationLoading(false);
    }
  };

  const handleOpenMissionLab = (mission) => {
    if (mission.labName === 'Planet Lab') onOpenPlanetLab?.();
    else if (mission.labName === 'Satellite Lab') onOpenSatelliteLab?.();
    else if (mission.labName === 'Solar System Playground') onOpenSolarPlayground?.();
    else if (mission.labName === 'Rocket Builder') onOpenRocketBuilder?.();
    else if (mission.labName === 'Space Knowledge Centre') onOpenLearn?.();
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setOperationLoading(true);
    setOperationError('');
    try {
      await apiRequest('/api/kid/feedback', {
        method: 'POST',
        body: JSON.stringify(fbForm),
      });
      setFbForm({ category: 'New experiment', title: '', message: '', satisfactionRating: 5 });
      setFeedbackSent(true);
      await loadFeedback();
    } catch (error) {
      setOperationError(error.message || 'Could not submit feedback.');
    } finally {
      setOperationLoading(false);
    }
  };

  const missions = useMemo(() => dashboard?.missions || [], [dashboard]);
  const activeMissions = useMemo(() => missions.filter((m) => !m.isCompleted), [missions]);
  const completedMissions = useMemo(() => missions.filter((m) => m.isCompleted), [missions]);
  const spotlightMission = activeMissions[0] || missions[0] || null;

  // Compute real overall progress percentage from missions + lessons
  const progressPercent = useMemo(() => {
    const mTotal = missions.reduce((sum, m) => sum + (m.totalSteps || 0), 0);
    const mDone = missions.reduce((sum, m) => sum + (m.completedSteps || 0), 0);
    const lTotal = dashboard?.learningProgress?.totalPublishedLessons || 0;
    const lDone = dashboard?.learningProgress?.completedLessons || 0;
    const denom = mTotal + lTotal;
    if (denom <= 0) return 0;
    return Math.min(100, Math.round(((mDone + lDone) / denom) * 100));
  }, [missions, dashboard]);

  const points = dashboard?.stats?.totalMissionPoints ?? 0;
  const explorerLevel = Math.max(1, Math.floor(points / 50) + 1);
  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (progressPercent / 100) * ringCirc;

  const badgePreviewList = badges.slice(0, 3);

  const navigateTab = (tabId) => {
    if (onChangeTab) onChangeTab(tabId);
  };

  return (
    <div className="kid-dash-wrap">
      {dashboardLoading && activeTab === 'home' && (
        <div className="kid-status-banner" role="status">
          Loading your space command center...
        </div>
      )}
      {dashboardError && (
        <div className="kid-status-banner is-error" role="alert">
          <span>{dashboardError}</span>
          <button type="button" className="kid-ghost-btn" onClick={loadDashboard}>
            Try again
          </button>
        </div>
      )}
      {dataError && <div className="kid-status-banner is-error" role="alert">{dataError}</div>}
      {operationError && <div className="kid-status-banner is-error" role="alert">{operationError}</div>}
      {operationMessage && <div className="kid-status-banner is-success" role="status">{operationMessage}</div>}

      {/* =================================================================
          HOME VIEW — MATCHES ATTACHED REFERENCE IMAGE
          ================================================================= */}
      {activeTab === 'home' && (
        <>
          <section className="kid-hero-stage" aria-label="Welcome and Space Labs">
            <div className="kid-deco-saturn"><DecoSaturnSvg /></div>
            <div className="kid-deco-galaxy"><DecoGalaxySvg /></div>

            <div className="kid-astronaut-col">
              <div className="kid-astronaut-frame">
                <img
                  src="/assets/kid-astronaut-moon.jpg"
                  alt="Smiling child astronaut sitting on the moon pointing up to the space labs"
                  className="kid-astronaut-img"
                />
              </div>
            </div>

            <div className="kid-hero-right-col">
              <div className="kid-welcome-head">
                <h1 className="kid-welcome-title">
                  Welcome,
                  <br />
                  <span className="kid-welcome-gold">Space Explorer!</span>
                  <span className="kid-spark-rays" aria-hidden="true">✦</span>
                </h1>
                <p className="kid-welcome-sub">
                  Ready for <strong>a new space adventure?</strong> Explore, experiment and
                  discover the secrets of our universe!
                </p>
              </div>

              <div className="kid-four-labs">
                <article className="kid-lab-card theme-purple">
                  <div className="kid-lab-media">
                    <PlanetLabRingedSvg />
                  </div>
                  <h2 className="kid-lab-title">Planet Lab</h2>
                  <p className="kid-lab-desc">Play with planets and see what happens!</p>
                  <button
                    type="button"
                    className="kid-lab-btn btn-purple"
                    onClick={onOpenPlanetLab}
                  >
                    <span>Explore</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </article>

                <article className="kid-lab-card theme-blue">
                  <div className="kid-lab-media">
                    <img
                      src="/assets/card-satellite-lab.jpg"
                      alt="Satellite orbiting above Earth"
                    />
                  </div>
                  <h2 className="kid-lab-title">Satellite Lab</h2>
                  <p className="kid-lab-desc">Build, launch and test satellites in orbit!</p>
                  <button
                    type="button"
                    className="kid-lab-btn btn-blue"
                    onClick={onOpenSatelliteLab}
                  >
                    <span>Explore</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </article>

                <article className="kid-lab-card theme-gold">
                  <div className="kid-lab-media">
                    <img
                      src="/assets/card-rocket-builder.jpg"
                      alt="Colorful rocket blasting off into space"
                    />
                  </div>
                  <h2 className="kid-lab-title">Rocket Builder</h2>
                  <p className="kid-lab-desc">Design your own rocket and launch it!</p>
                  <button
                    type="button"
                    className="kid-lab-btn btn-gold"
                    onClick={onOpenRocketBuilder}
                  >
                    <span>Build</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </article>

                <article className="kid-lab-card theme-teal">
                  <div className="kid-lab-media">
                    <img
                      src="/assets/card-solar-playground.jpg"
                      alt="Golden Sun surrounded by orbiting planets"
                    />
                  </div>
                  <h2 className="kid-lab-title">Solar Playground</h2>
                  <p className="kid-lab-desc">Explore the solar system in your own way!</p>
                  <button
                    type="button"
                    className="kid-lab-btn btn-teal"
                    onClick={onOpenSolarPlayground}
                  >
                    <span>Play</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </article>
              </div>
            </div>
          </section>

          {/* Lower 3-Card Row matching Reference */}
          <section className="kid-lower-row" aria-label="Mission, Progress and Badges">
            {/* 1. Continue Your Mission */}
            <article className="kid-widget-card">
              <div className="kid-widget-head">
                <h2 className="kid-widget-title">
                  <Target size={19} color="#ffc857" aria-hidden="true" />
                  <span>Continue Your Mission</span>
                </h2>
                <button
                  type="button"
                  className="kid-widget-link"
                  onClick={() => navigateTab('missions')}
                >
                  <span>View All</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>

              {spotlightMission ? (
                <div className="kid-mission-spot">
                  <div className="kid-mission-thumb">
                    <img src="/assets/card-rocket-builder.jpg" alt={spotlightMission.title} />
                  </div>
                  <div>
                    <h3 className="kid-mission-spot-title">{spotlightMission.title}</h3>
                    <p className="kid-mission-spot-desc">{spotlightMission.description}</p>
                    <div className="kid-progress-row">
                      <div className="kid-progress-track">
                        <div
                          className="kid-progress-fill"
                          style={{
                            width: `${
                              spotlightMission.totalSteps > 0
                                ? Math.min(
                                    100,
                                    Math.round(
                                      (spotlightMission.completedSteps /
                                        spotlightMission.totalSteps) *
                                        100
                                    )
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <span className="kid-progress-count">
                        {spotlightMission.completedSteps} / {spotlightMission.totalSteps}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="kid-play-circle"
                    onClick={() =>
                      spotlightMission.isStarted
                        ? handleOpenMissionLab(spotlightMission)
                        : handleStartMission(spotlightMission._id)
                    }
                    aria-label={`Continue ${spotlightMission.title}`}
                  >
                    <Play size={20} fill="currentColor" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="kid-mission-spot" style={{ gridTemplateColumns: '1fr' }}>
                  <p style={{ margin: 0, color: '#aab9d0', fontSize: '0.88rem' }}>
                    No active missions right now. Explore Planet Lab, Satellite Lab, or Rocket
                    Builder to keep experimenting!
                  </p>
                </div>
              )}
            </article>

            {/* 2. Your Progress Ring */}
            <article className="kid-widget-card">
              <div className="kid-widget-head">
                <h2 className="kid-widget-title">
                  <BarChart3 size={19} color="#4de1d2" aria-hidden="true" />
                  <span>Your Progress</span>
                </h2>
              </div>

              <div className="kid-ring-body">
                <svg viewBox="0 0 96 96" className="kid-ring-svg" aria-label={`${progressPercent}% complete`}>
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(100, 116, 139, 0.28)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#kidRingGrad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 48 48)"
                  />
                  <defs>
                    <linearGradient id="kidRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4de1d2" />
                      <stop offset="100%" stopColor="#38bdf8" />
                    </linearGradient>
                  </defs>
                  <text
                    x="48"
                    y="53"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="18"
                    fontWeight="900"
                    fontFamily="Nunito, sans-serif"
                  >
                    {progressPercent}%
                  </text>
                </svg>

                <div className="kid-ring-meta">
                  <span className="kid-ring-level">
                    <Star size={16} color="#ffc857" fill="#ffc857" aria-hidden="true" />
                    <span>Level {explorerLevel}</span>
                  </span>
                  <span className="kid-ring-rank">Space Cadet</span>
                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{points} pts</span>
                </div>
              </div>
            </article>

            {/* 3. Your Badges */}
            <article className="kid-widget-card">
              <div className="kid-widget-head">
                <h2 className="kid-widget-title">
                  <Award size={19} color="#ffc857" aria-hidden="true" />
                  <span>Your Badges</span>
                </h2>
                <button
                  type="button"
                  className="kid-widget-link"
                  onClick={() => navigateTab('badges')}
                >
                  <span>View All</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>

              {badgePreviewList.length > 0 ? (
                <div className="kid-badges-trio">
                  {badgePreviewList.map((badge) => (
                    <div key={badge._id} className="kid-hex-badge">
                      <div className={`kid-hex-shield ${badge.earned ? '' : 'is-locked'}`}>
                        <div className="kid-hex-inner">
                          {BadgeIconForTitle(badge.title, badge.earned)}
                        </div>
                      </div>
                      <span className="kid-hex-name">{badge.title}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, color: '#aab9d0', fontSize: '0.84rem' }}>
                  Complete missions to unlock your first achievement badges!
                </p>
              )}
            </article>
          </section>
        </>
      )}

      {/* =================================================================
          MISSIONS VIEW
          ================================================================= */}
      {activeTab === 'missions' && (
        <div>
          <div className="kid-section-head">
            <div>
              <h1 className="kid-section-heading">My Missions</h1>
              <p className="kid-section-sub">
                Start missions, finish steps in the labs, and earn mission points!
              </p>
            </div>
            <button type="button" className="kid-ghost-btn" onClick={() => navigateTab('home')}>
              Back to Home
            </button>
          </div>

          <div className="kid-grid-2">
            <div className="kid-card">
              <h2 className="kid-card-title">Active Missions ({activeMissions.length})</h2>
              {activeMissions.length === 0 ? (
                <p style={{ color: '#aab9d0' }}>No active missions right now.</p>
              ) : (
                activeMissions.map((m) => {
                  const pct = m.totalSteps > 0 ? Math.round((m.completedSteps / m.totalSteps) * 100) : 0;
                  return (
                    <div
                      key={m._id}
                      style={{
                        padding: '0.9rem',
                        borderRadius: 16,
                        background: 'rgba(9,15,38,0.55)',
                        border: '1px solid rgba(120,101,248,0.22)',
                        marginBottom: '0.85rem',
                      }}
                    >
                      <strong style={{ color: '#fff', fontSize: '1rem' }}>{m.title}</strong>
                      <p style={{ color: '#aab9d0', fontSize: '0.86rem', margin: '0.3rem 0 0.6rem' }}>
                        {m.description}
                      </p>
                      <div className="kid-progress-row" style={{ marginBottom: '0.65rem' }}>
                        <div className="kid-progress-track">
                          <div className="kid-progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="kid-progress-count">
                          {m.completedSteps} / {m.totalSteps}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="kid-action-btn"
                          disabled={operationLoading}
                          onClick={() =>
                            m.isStarted ? handleAdvanceMission(m._id) : handleStartMission(m._id)
                          }
                        >
                          <Rocket size={14} />
                          <span>{m.isStarted ? 'Complete Step' : 'Start Mission'}</span>
                        </button>
                        {m.isStarted && m.labName && (
                          <button
                            type="button"
                            className="kid-ghost-btn"
                            onClick={() => handleOpenMissionLab(m)}
                          >
                            <Compass size={14} />
                            <span>Open {m.labName}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Completed Missions ({completedMissions.length})</h2>
              {completedMissions.length === 0 ? (
                <p style={{ color: '#aab9d0' }}>Finish a mission to see it celebrated here!</p>
              ) : (
                completedMissions.map((m) => (
                  <div
                    key={m._id}
                    style={{
                      padding: '0.8rem',
                      borderRadius: 14,
                      background: 'rgba(77, 225, 210, 0.1)',
                      border: '1px solid rgba(77, 225, 210, 0.35)',
                      marginBottom: '0.7rem',
                    }}
                  >
                    <strong style={{ color: '#4de1d2' }}>{m.title}</strong>
                    <p style={{ margin: '0.2rem 0 0', color: '#e2e8f0', fontSize: '0.84rem' }}>
                      {m.totalSteps}/{m.totalSteps} steps • {m.pointsAwarded || 0} points earned
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          BADGES VIEW
          ================================================================= */}
      {activeTab === 'badges' && (
        <div>
          <div className="kid-section-head">
            <div>
              <h1 className="kid-section-heading">My Badges</h1>
              <p className="kid-section-sub">
                Collect glowing cosmic badges by completing space missions and experiments!
              </p>
            </div>
            <button type="button" className="kid-ghost-btn" onClick={() => navigateTab('home')}>
              Back to Home
            </button>
          </div>

          {tabLoading && <p role="status">Loading your badges...</p>}

          <div className="kid-grid-3">
            {badges.length === 0 ? (
              <div className="kid-card">
                <p style={{ color: '#aab9d0', margin: 0 }}>No badges are available yet.</p>
              </div>
            ) : (
              badges.map((b) => (
                <article
                  key={b._id}
                  className="kid-card"
                  style={{
                    textAlign: 'center',
                    borderColor: b.earned ? 'rgba(255, 200, 87, 0.55)' : 'rgba(100,116,139,0.28)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.7rem' }}>
                    <div className={`kid-hex-shield ${b.earned ? '' : 'is-locked'}`}>
                      <div className="kid-hex-inner">
                        {BadgeIconForTitle(b.title, b.earned)}
                      </div>
                    </div>
                  </div>
                  <h2 className="kid-card-title" style={{ marginBottom: '0.3rem' }}>
                    {b.title}
                  </h2>
                  <p style={{ color: b.earned ? '#ffc857' : '#94a3b8', fontSize: '0.84rem', fontWeight: 700, margin: 0 }}>
                    {b.earned ? 'Unlocked!' : 'Keep exploring to unlock'}
                  </p>
                  {b.description && (
                    <p style={{ color: '#aab9d0', fontSize: '0.82rem', margin: '0.45rem 0 0' }}>
                      {b.description}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* =================================================================
          MY JOURNEY & PROFILE VIEW
          ================================================================= */}
      {activeTab === 'journey' && (
        <div>
          <div className="kid-section-head">
            <div>
              <h1 className="kid-section-heading">My Journey &amp; Profile</h1>
              <p className="kid-section-sub">
                {dashboard?.profile?.name || 'Space Explorer'} • Age group:{' '}
                {dashboard?.profile?.ageGroup || 'Not set'} • Level {explorerLevel} Space Cadet
              </p>
            </div>
            <button type="button" className="kid-ghost-btn" onClick={() => navigateTab('feedback')}>
              <MessageSquare size={15} />
              <span>Share an Idea</span>
            </button>
          </div>

          <div className="kid-stats-grid">
            <div className="kid-kpi-tile">
              <span className="kid-kpi-num">
                {dashboard?.stats?.completedExperiments ?? dashboard?.stats?.totalExperiments ?? 0}
              </span>
              <span className="kid-kpi-label">Completed Experiments</span>
            </div>
            <div className="kid-kpi-tile">
              <span className="kid-kpi-num" style={{ color: '#ffc857' }}>
                {points}
              </span>
              <span className="kid-kpi-label">Earned Mission Points</span>
            </div>
            <div className="kid-kpi-tile">
              <span className="kid-kpi-num" style={{ color: '#9b7dfb' }}>
                {dashboard?.stats?.earnedBadgesCount ?? 0}
              </span>
              <span className="kid-kpi-label">Earned Badges</span>
            </div>
            <div className="kid-kpi-tile">
              <span className="kid-kpi-num" style={{ color: '#38bdf8' }}>
                {dashboard?.stats?.completedMissionsCount ?? 0}
              </span>
              <span className="kid-kpi-label">Missions Completed</span>
            </div>
          </div>

          <div className="kid-grid-2">
            <div className="kid-card">
              <h2 className="kid-card-title">Learning Progress</h2>
              <p style={{ color: '#e2e8f0', margin: '0 0 0.65rem' }}>
                Lessons completed: {dashboard?.learningProgress?.completedLessons ?? 0} /{' '}
                {dashboard?.learningProgress?.totalPublishedLessons ?? 0}
              </p>
              <div className="kid-progress-track" style={{ marginBottom: '0.85rem' }}>
                <div
                  className="kid-progress-fill"
                  style={{
                    width: `${
                      (dashboard?.learningProgress?.totalPublishedLessons ?? 0) > 0
                        ? Math.round(
                            (dashboard.learningProgress.completedLessons /
                              dashboard.learningProgress.totalPublishedLessons) *
                              100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {onOpenLearn && (
                  <button type="button" className="kid-action-btn" onClick={onOpenLearn}>
                    <BookOpen size={15} />
                    <span>Continue Learning</span>
                  </button>
                )}
                {onOpenExperiments && (
                  <button type="button" className="kid-ghost-btn" onClick={onOpenExperiments}>
                    <FlaskConical size={15} />
                    <span>Experiment Lab</span>
                  </button>
                )}
              </div>
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Recent Activity History</h2>
              {(dashboard?.recentActivities || []).length === 0 ? (
                <p style={{ color: '#aab9d0', margin: 0 }}>
                  Your experiment and lesson activity will appear here.
                </p>
              ) : (
                dashboard.recentActivities.map((activity, index) => (
                  <div
                    key={`${activity.type}-${activity.createdAt}-${index}`}
                    style={{
                      padding: '0.65rem 0',
                      borderBottom: '1px solid rgba(148,163,184,0.14)',
                    }}
                  >
                    <strong style={{ color: '#f8fafc' }}>{activity.title}</strong>
                    <p style={{ color: '#aab9d0', fontSize: '0.84rem', margin: '0.2rem 0' }}>
                      {activity.detail} · {activity.status}
                    </p>
                    <small style={{ color: '#64748b' }}>
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          SPACE KNOWLEDGE CENTRE (API)
          ================================================================= */}
      {activeTab === 'knowledge' && (
        <div>
          <div className="kid-section-head">
            <h1 className="kid-section-heading">Space Knowledge Centre</h1>
            <button type="button" className="kid-ghost-btn" onClick={onOpenLearn}>
              Open Space Academy
            </button>
          </div>
          {tabLoading && <p role="status">Loading published content...</p>}
          <div className="kid-grid-2">
            {knowledge.map((item) => (
              <article key={item._id} className="kid-card">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.title} className="kid-knowledge-img" />
                )}
                <span className="admin-status-pill">{item.category}</span>
                <h2 className="kid-card-title" style={{ marginTop: '0.5rem' }}>
                  {item.title}
                </h2>
                <p style={{ color: '#aab9d0', lineHeight: 1.55 }}>{item.description}</p>
                {item.factHighlight && (
                  <p style={{ color: '#ffc857', marginTop: '0.65rem', fontWeight: 700 }}>
                    Fun Fact: {item.factHighlight}
                  </p>
                )}
              </article>
            ))}
            {knowledge.length === 0 && !dataError && !tabLoading && (
              <div className="kid-card">
                <p style={{ color: '#aab9d0', margin: 0 }}>No published learning content yet.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================
          FEEDBACK VIEW
          ================================================================= */}
      {activeTab === 'feedback' && (
        <div>
          <div className="kid-section-head">
            <h1 className="kid-section-heading">Tell Us What You Want!</h1>
            <button type="button" className="kid-ghost-btn" onClick={() => navigateTab('home')}>
              Back to Home
            </button>
          </div>
          <div className="kid-grid-2">
            <form className="kid-card" onSubmit={handleSubmitFeedback}>
              <h2 className="kid-card-title">Send a Space Idea</h2>
              {feedbackSent && (
                <div className="kid-status-banner is-success" style={{ marginBottom: '0.75rem' }}>
                  Thank you! Your space idea was sent to Mission Control!
                </div>
              )}
              <div className="auth-form">
                <select
                  className="auth-select"
                  value={fbForm.category}
                  onChange={(e) => setFbForm((p) => ({ ...p, category: e.target.value }))}
                >
                  <option value="New planet or space topic">New planet or space topic</option>
                  <option value="New experiment">New experiment</option>
                  <option value="New game or activity">New game or activity</option>
                  <option value="Website improvement">Website improvement</option>
                  <option value="Report a problem">Report a problem</option>
                  <option value="General suggestion">General suggestion</option>
                </select>
                <input
                  className="auth-input"
                  required
                  placeholder="Short title for your idea"
                  value={fbForm.title}
                  onChange={(e) => setFbForm((p) => ({ ...p, title: e.target.value }))}
                />
                <textarea
                  className="admin-textarea"
                  required
                  placeholder="Tell us your idea or what you enjoyed!"
                  value={fbForm.message}
                  onChange={(e) => setFbForm((p) => ({ ...p, message: e.target.value }))}
                />
                <button type="submit" className="kid-action-btn" disabled={operationLoading}>
                  {operationLoading ? 'Sending...' : 'Send My Idea'}
                </button>
              </div>
            </form>

            <div className="kid-card">
              <h2 className="kid-card-title">Your Sent Ideas &amp; Replies</h2>
              {tabLoading && <p role="status">Loading your feedback...</p>}
              {feedbackList.length === 0 && !tabLoading ? (
                <p style={{ color: '#aab9d0', margin: 0 }}>
                  You haven’t sent any ideas yet. Share one on the left!
                </p>
              ) : (
                feedbackList.map((fb) => (
                  <div
                    key={fb._id}
                    style={{
                      marginBottom: '0.9rem',
                      padding: '0.8rem',
                      borderRadius: 14,
                      background: 'rgba(9,15,38,0.5)',
                    }}
                  >
                    <strong style={{ color: '#fff' }}>{fb.title}</strong>{' '}
                    <span className="admin-status-pill">{fb.status}</span>
                    <p style={{ color: '#aab9d0', fontSize: '0.86rem', margin: '0.3rem 0 0' }}>
                      {fb.message}
                    </p>
                    {fb.adminResponse && (
                      <p style={{ color: '#4de1d2', fontSize: '0.84rem', marginTop: '0.35rem' }}>
                        <strong>Admin Reply:</strong> {fb.adminResponse}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
