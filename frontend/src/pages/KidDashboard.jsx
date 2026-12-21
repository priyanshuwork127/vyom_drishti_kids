import { useCallback, useEffect, useState } from 'react';
import { Award, BookOpen, Compass, Flag, MessageSquare, Rocket, Sparkles } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import { AvatarIllustration } from '../components/CosmicIllustrations';
import './KidDashboard.css';

const KID_TABS = [
  { id: 'home', label: 'My Space Home', icon: Sparkles },
  { id: 'labs', label: 'Explore Labs', icon: Compass },
  { id: 'knowledge', label: 'Space Knowledge Centre', icon: BookOpen },
  { id: 'missions', label: 'My Missions & Badges', icon: Flag },
  { id: 'feedback', label: 'Tell Us What You Want', icon: MessageSquare },
];

export default function KidDashboard({
  onOpenPlanetLab,
  onOpenSatelliteLab,
  onOpenSolarPlayground,
  onOpenRocketBuilder,
  onOpenLearn,
  onOpenExperiments,
}) {
  const [activeTab, setActiveTab] = useState('home');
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
      setDataError('');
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
      setDataError('');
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
      setDataError('');
    } catch (error) {
      setBadges([]);
      setDataError(error.message || 'Could not load your badges.');
    } finally {
      setTabLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (activeTab === 'knowledge') loadKnowledge();
    if (activeTab === 'feedback') loadFeedback();
    if (activeTab === 'missions') loadBadges();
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
      setOperationMessage('Mission progress saved.');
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
      setOperationMessage('Mission started. Your progress is saved to your account.');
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

  return (
    <div className="kid-dashboard-page">
      <div className="container">
        {dashboardLoading && <p role="status">Loading your dashboard…</p>}
        {dashboardError && (
          <div className="auth-error" role="alert">
            <p>{dashboardError}</p>
            <button type="button" className="admin-btn-ghost" onClick={loadDashboard}>Try again</button>
          </div>
        )}
        {dataError && <p className="auth-error" role="alert">{dataError}</p>}
        {operationError && <p className="auth-error" role="alert">{operationError}</p>}
        {operationMessage && <p className="kid-feedback-confirm" role="status">{operationMessage}</p>}
        <div className="kid-hero-banner">
          <div className="kid-hero-left">
            <AvatarIllustration size={58} />
            <div>
              <h1 className="kid-hero-title">
                Hello, {dashboard?.profile?.name || 'Space Explorer'}!
              </h1>
              <p className="kid-hero-sub">
                Welcome to your personal space command center. Age group: {dashboard?.profile?.ageGroup || 'Not set'}.
              </p>
            </div>
          </div>

          <div className="kid-stats-pills">
            <span className="kid-stat-pill">
              Completed Experiments: {dashboard?.stats?.completedExperiments ?? dashboard?.stats?.totalExperiments ?? 0}
            </span>
            <span className="kid-stat-pill">
              Badges: {dashboard?.stats?.earnedBadgesCount ?? 0}
            </span>
            <span className="kid-stat-pill">
              Missions Done: {dashboard?.stats?.completedMissionsCount ?? 0}
            </span>
            <span className="kid-stat-pill">
              Mission Points: {dashboard?.stats?.totalMissionPoints ?? 0}
            </span>
            <span className="kid-stat-pill">
              Active Missions: {dashboard?.stats?.activeMissionsCount ?? 0}
            </span>
          </div>
        </div>

        <div className="kid-tabs-row" role="tablist">
          {KID_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`kid-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'home' && (
          <div className="kid-grid-2">
            <div className="kid-card">
              <h2 className="kid-card-title">Latest Space Discoveries</h2>
              {(dashboard?.latestDiscoveries || []).length === 0 ? (
                <p>No discoveries published yet—check back soon!</p>
              ) : (
                dashboard.latestDiscoveries.map((item) => (
                  <div key={item._id} style={{ marginBottom: '0.85rem' }}>
                    <strong>{item.title}</strong> ({item.category})
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {item.factHighlight || item.description}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Your Current Missions</h2>
              {(dashboard?.missions || []).filter((mission) => !mission.isCompleted).map((m) => (
                <div key={m._id} style={{ marginBottom: '0.85rem' }}>
                  <strong>{m.title}</strong> — {m.completedSteps}/{m.totalSteps} steps
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    {m.description}
                  </p>
                  {m.pointsReward > 0 && <small>Reward: {m.pointsReward} points</small>}
                </div>
              ))}
              {(dashboard?.missions || []).every((mission) => mission.isCompleted) && <p>No active missions yet. Check back soon!</p>}
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Learning Progress</h2>
              <p>
                Lessons completed: {dashboard?.learningProgress?.completedLessons ?? 0} / {dashboard?.learningProgress?.totalPublishedLessons ?? 0}
              </p>
              {(dashboard?.learningProgress?.totalPublishedLessons ?? 0) > 0 && (
                <progress
                  value={dashboard.learningProgress.completedLessons}
                  max={dashboard.learningProgress.totalPublishedLessons}
                  aria-label="Learning lesson completion progress"
                />
              )}
              {onOpenLearn && <button type="button" className="admin-btn-ghost" onClick={onOpenLearn}>Continue Learning</button>}
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Recent Activities</h2>
              {(dashboard?.recentActivities || []).length === 0 ? (
                <p>Your experiment and lesson activity will appear here.</p>
              ) : dashboard.recentActivities.map((activity, index) => (
                <div key={`${activity.type}-${activity.createdAt}-${index}`} style={{ marginBottom: '0.7rem' }}>
                  <strong>{activity.title}</strong>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.2rem 0' }}>
                    {activity.detail} · {activity.status}
                  </p>
                  <small>{new Date(activity.createdAt).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'labs' && (
          <div className="kid-card">
            <h2 className="kid-card-title">Explore All 4 Space Labs</h2>
            <div className="kid-labs-grid">
              <button type="button" className="kid-lab-launch-btn" onClick={onOpenPlanetLab}>
                <strong>Planet Lab</strong>
                <span>Experiment with gravity, mass, and planet orbits.</span>
              </button>
              <button type="button" className="kid-lab-launch-btn" onClick={onOpenSatelliteLab}>
                <strong>Satellite Lab</strong>
                <span>Watch ISS, Weather, Comms & Nav satellites orbit Earth.</span>
              </button>
              <button type="button" className="kid-lab-launch-btn" onClick={onOpenSolarPlayground}>
                <strong>Solar System Playground</strong>
                <span>Change planets and see real N-body gravity in action!</span>
              </button>
              <button type="button" className="kid-lab-launch-btn" onClick={onOpenRocketBuilder}>
                <strong>Rocket Builder</strong>
                <span>Build your own multi-stage rocket and check launch readiness.</span>
              </button>
              <button type="button" className="kid-lab-launch-btn" onClick={onOpenLearn}>
                <strong>Space Academy (Learn)</strong>
                <span>Explore Space Updates, Planet/Satellite/Rocket Schools, and lessons!</span>
              </button>
              <button type="button" className="kid-lab-launch-btn" onClick={onOpenExperiments}>
                <strong>Experiment Lab</strong>
                <span>Test gravity, satellite altitudes, rocket fuel &amp; stages, and orbits!</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'knowledge' && (
          <div className="kid-grid-2">
            {tabLoading && <p role="status">Loading published content…</p>}
            {knowledge.map((item) => (
              <article key={item._id} className="kid-card">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.title} className="kid-knowledge-img" />
                )}
                <span className="admin-status-pill">{item.category}</span>
                <h2 className="kid-card-title" style={{ marginTop: '0.5rem' }}>
                  {item.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {item.description}
                </p>
                {item.factHighlight && (
                  <p style={{ color: '#fde047', marginTop: '0.65rem', fontWeight: 700 }}>
                    Fun Fact: {item.factHighlight}
                  </p>
                )}
              </article>
            ))}
            {knowledge.length === 0 && !dataError && <p>No published learning content yet.</p>}
          </div>
        )}

        {activeTab === 'missions' && (
          <div className="kid-grid-2">
            {tabLoading && <p role="status">Loading your badges…</p>}
            <div className="kid-card">
              <h2 className="kid-card-title">Active Missions</h2>
              {(dashboard?.missions || []).filter((mission) => !mission.isCompleted).map((m) => (
                <div key={m._id} style={{ marginBottom: '1rem' }}>
                  <strong>{m.title}</strong> ({m.completedSteps}/{m.totalSteps})
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {m.description}
                  </p>
                  {!m.isCompleted && (
                    <button
                      type="button"
                      className="admin-btn-primary"
                      style={{ marginTop: '0.45rem' }}
                      disabled={operationLoading}
                      onClick={() => (m.isStarted ? handleAdvanceMission(m._id) : handleStartMission(m._id))}
                    >
                      <Rocket size={14} />
                      <span>{m.isStarted ? 'Complete Step' : 'Start Mission'}</span>
                    </button>
                  )}
                  {!m.isCompleted && m.isStarted && (
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      style={{ margin: '0.45rem 0 0 0.4rem' }}
                      onClick={() => handleOpenMissionLab(m)}
                    >
                      <Compass size={14} />
                      <span>Open {m.labName}</span>
                    </button>
                  )}
                </div>
              ))}
              {(dashboard?.missions || []).every((mission) => mission.isCompleted) && <p>No active missions are available.</p>}
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Completed Missions</h2>
              {(dashboard?.missions || []).filter((mission) => mission.isCompleted).map((mission) => (
                <div key={mission._id} style={{ marginBottom: '0.7rem' }}>
                  <strong>{mission.title}</strong> — {mission.totalSteps}/{mission.totalSteps} steps · {mission.pointsAwarded || 0} points earned
                </div>
              ))}
              {(dashboard?.missions || []).every((mission) => !mission.isCompleted) && <p>No missions completed yet.</p>}
            </div>

            <div className="kid-card">
              <h2 className="kid-card-title">Your Badges</h2>
              {badges.map((b) => (
                <div key={b._id} style={{ marginBottom: '0.75rem' }}>
                  <Award size={16} color={b.earned ? '#facc15' : '#64748b'} />{' '}
                  <strong>{b.title}</strong> — {b.earned ? 'Earned!' : 'Keep exploring'}
                </div>
              ))}
              {badges.length === 0 && <p>No badges are available yet.</p>}
            </div>
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="kid-grid-2">
            {tabLoading && <p role="status">Loading your feedback…</p>}
            <form className="kid-card" onSubmit={handleSubmitFeedback}>
              <h2 className="kid-card-title">Tell Us What You Want!</h2>
              {feedbackSent && (
                <div className="kid-feedback-confirm">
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
                <button type="submit" className="auth-submit-btn" disabled={operationLoading}>
                  {operationLoading ? 'Sending…' : 'Send My Idea'}
                </button>
              </div>
            </form>

            <div className="kid-card">
              <h2 className="kid-card-title">Your Sent Ideas & Replies</h2>
              {feedbackList.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  You haven’t sent any ideas yet. Share one on the left!
                </p>
              ) : (
                feedbackList.map((fb) => (
                  <div key={fb._id} style={{ marginBottom: '1rem' }}>
                    <strong>{fb.title}</strong>{' '}
                    <span className="admin-status-pill">{fb.status}</span>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                      {fb.message}
                    </p>
                    {fb.adminResponse && (
                      <p style={{ color: '#67e8f9', fontSize: '0.86rem', marginTop: '0.25rem' }}>
                        <strong>Admin Reply:</strong> {fb.adminResponse}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

