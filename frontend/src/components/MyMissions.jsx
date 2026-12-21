import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Flag,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { MISSIONS_DATA } from '../data/homeData';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';
import './MyMissions.css';

export default function MyMissions() {
  const [expandedIds, setExpandedIds] = useState({});
  const [kidMissionState, setKidMissionState] = useState({ userId: null, items: [], loading: false, error: '' });
  const { user } = useAuth();
  const isKidAccount = user?.role === 'kid';

  useEffect(() => {
    if (!isKidAccount) return undefined;

    let active = true;
    setKidMissionState({ userId: user.id, items: [], loading: true, error: '' });
    apiRequest('/api/kid/missions')
      .then((data) => {
        if (active) setKidMissionState({ userId: user.id, items: data.items || [], loading: false, error: '' });
      })
      .catch((error) => {
        if (active) setKidMissionState({ userId: user.id, items: [], loading: false, error: error.message || 'Could not load missions.' });
      });

    return () => { active = false; };
  }, [isKidAccount, user?.id]);

  const remoteMissions = kidMissionState.userId === user?.id ? kidMissionState.items : [];
  const missions = isKidAccount
    ? remoteMissions.map((mission) => ({
        ...mission,
        id: mission._id,
        progressPercent: mission.totalSteps > 0
          ? Math.round((mission.completedSteps / mission.totalSteps) * 100)
          : 0,
        reward: [mission.rewardBadgeId?.title, mission.pointsReward > 0 ? `${mission.pointsReward} points` : null]
          .filter(Boolean)
          .join(' • ') || 'No reward configured',
        theme: mission.labName === 'Planet Lab' ? 'amber'
          : mission.labName === 'Satellite Lab' ? 'blue'
            : mission.labName === 'Rocket Builder' ? 'coral' : 'purple',
        steps: Array.from({ length: mission.totalSteps }, (_, index) => ({
          label: `Complete a ${mission.labName} activity`,
          done: index < mission.completedSteps,
        })),
      }))
    : MISSIONS_DATA;

  const toggleSteps = (missionId) => {
    setExpandedIds((prev) => ({
      ...prev,
      [missionId]: !prev[missionId],
    }));
  };

  return (
    <section id="missions" className="missions-section" aria-labelledby="missions-heading">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Flag size={14} aria-hidden="true" />
            <span>My Missions</span>
          </div>
          <h2 id="missions-heading" className="section-title">
            Your Space Mission Log
          </h2>
          <p className="section-subtitle">
            Track your cosmic quests and complete fun steps to unlock new rewards!
          </p>
        </div>

        <div className="missions-grid">
          {isKidAccount && kidMissionState.loading && <p role="status">Loading your missions…</p>}
          {isKidAccount && kidMissionState.error && <p role="alert" className="auth-error">{kidMissionState.error}</p>}
          {missions.map((mission) => {
            const isExpanded = Boolean(expandedIds[mission.id]);
            const isComplete = mission.progressPercent === 100;
            const stepsListId = `mission-steps-${mission.id}`;

            return (
              <article
                key={mission.id}
                className={`mission-card mission-card--${mission.theme}`}
              >
                <div className="mission-top-row">
                  <span className={`mission-lab-tag mission-lab-tag--${mission.theme}`}>
                    <Sparkles size={13} aria-hidden="true" />
                    {mission.labName}
                  </span>
                  <span className="mission-step-pill">
                    {mission.completedSteps} / {mission.totalSteps} steps
                  </span>
                </div>

                <h3 className="mission-title">{mission.title}</h3>
                <p className="mission-description">{mission.description}</p>

                <div className="mission-progress-block">
                  <div className="mission-progress-labels">
                    <span>{isComplete ? 'Mission Complete!' : 'Progress'}</span>
                    <span>{mission.progressPercent}%</span>
                  </div>
                  <div
                    className="mission-progress-track"
                    role="progressbar"
                    aria-valuenow={mission.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${mission.title} progress`}
                  >
                    <div
                      className={`mission-progress-fill mission-progress-fill--${mission.theme}`}
                      style={{ width: `${mission.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mission-reward-row">
                  <span className="mission-reward">
                    <Trophy size={15} aria-hidden="true" />
                    {mission.reward}
                  </span>
                  <button
                    type="button"
                    className="mission-steps-btn"
                    onClick={() => toggleSteps(mission.id)}
                    aria-expanded={isExpanded}
                    aria-controls={stepsListId}
                    aria-label={`${isExpanded ? 'Hide' : 'View'} mission steps for ${mission.title}`}
                  >
                    <span>{isExpanded ? 'Hide Steps' : 'View Steps'}</span>
                    {isExpanded ? (
                      <ChevronUp size={15} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={15} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <ul id={stepsListId} className="mission-steps-list">
                    {mission.steps.map((step) => (
                      <li
                        key={step.label}
                        className={`mission-step-item ${step.done ? 'is-done' : ''}`}
                      >
                        {step.done ? (
                          <CheckCircle2 size={16} color="#4ade80" aria-hidden="true" />
                        ) : (
                          <Circle size={16} color="#94a3b8" aria-hidden="true" />
                        )}
                        <span>{step.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

