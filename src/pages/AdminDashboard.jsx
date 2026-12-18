import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  FlaskConical,
  GraduationCap,
  MessageSquare,
  Plus,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { API_BASE_URL, apiRequest } from '../services/apiClient';
import { useLearn } from '../context/LearnContext';
import AdminLearningOverview from '../components/admin-learn/AdminLearningOverview';
import ManageSpaceUpdates from '../components/admin-learn/ManageSpaceUpdates';
import ManageLearningModules from '../components/admin-learn/ManageLearningModules';
import AdminExperimentManagement from '../components/admin-experiments/AdminExperimentManagement';
import './AdminDashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const TABS = [
  { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'learn-mgmt', label: 'Learning Management', icon: GraduationCap },
  { id: 'experiments-mgmt', label: 'Experiment Management', icon: FlaskConical },
  { id: 'content', label: 'Space Knowledge Centre', icon: BookOpen },
  { id: 'feedback', label: 'What Kids Want', icon: MessageSquare },
  { id: 'experiments', label: 'Experiment Monitoring', icon: Activity },
  { id: 'missions', label: 'Missions & Badges', icon: Award },
];

const CATEGORIES = [
  'Planets',
  'Stars',
  'Galaxies',
  'Satellites',
  'Rockets',
  'Astronauts',
  'Space Missions',
  'Space Facts',
];

export default function AdminDashboard({ onBackToHome }) {
  const {
    spaceUpdates,
    modules,
    addSpaceUpdate,
    updateSpaceUpdate,
    deleteSpaceUpdate,
    togglePublishUpdate,
    addModule,
    updateModule,
    deleteModule,
    togglePublishModule,
    saveLesson,
    deleteLesson,
    moveLessonOrder,
  } = useLearn();

  const [activeTab, setActiveTab] = useState('overview');
  const [learnSubTab, setLearnSubTab] = useState('overview');
  const [period, setPeriod] = useState('daily');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [contentItems, setContentItems] = useState([]);
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [experimentsData, setExperimentsData] = useState(null);
  const [missionsData, setMissionsData] = useState({ missions: [], badges: [] });
  const [errorMsg, setErrorMsg] = useState('');

  // Content form state
  const [contentForm, setContentForm] = useState({
    title: '',
    description: '',
    category: 'Planets',
    difficultyLevel: 'Explorer (9-11)',
    imageUrl: '',
    factHighlight: '',
    quizQuestion: '',
    isPublished: true,
  });

  // Mission & Badge form state
  const [missionForm, setMissionForm] = useState({
    title: '',
    description: '',
    labName: 'Planet Lab',
    difficultyLevel: 'Easy',
    totalSteps: 3,
    rewardBadgeId: '',
  });
  const [badgeForm, setBadgeForm] = useState({
    title: '',
    subtitle: '',
    iconType: 'star',
    theme: 'amber',
  });

  const loadAnalytics = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/admin/analytics?period=${period}`);
      setAnalytics(data);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, [period]);

  const loadUsers = useCallback(async () => {
    try {
      const data = await apiRequest(
        `/api/admin/users?search=${encodeURIComponent(userSearch)}`
      );
      setUsers(data.users || []);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, [userSearch]);

  const loadContent = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/content');
      setContentItems(data.items || []);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, []);

  const loadFeedback = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/feedback');
      setFeedbackItems(data.items || []);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, []);

  const loadExperiments = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/experiments');
      setExperimentsData(data);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, []);

  const loadMissionsAndBadges = useCallback(async () => {
    try {
      const [mData, bData] = await Promise.all([
        apiRequest('/api/admin/missions'),
        apiRequest('/api/admin/badges'),
      ]);
      setMissionsData({
        missions: mData.missions || [],
        badges: bData.badges || [],
      });
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'overview') loadAnalytics();
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'content') loadContent();
    if (activeTab === 'feedback') loadFeedback();
    if (activeTab === 'experiments') loadExperiments();
    if (activeTab === 'missions') loadMissionsAndBadges();
  }, [
    activeTab,
    loadAnalytics,
    loadUsers,
    loadContent,
    loadFeedback,
    loadExperiments,
    loadMissionsAndBadges,
  ]);

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await apiRequest('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      setContentForm((prev) => ({
        ...prev,
        imageUrl: `${API_BASE_URL}${res.url}`,
      }));
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateContent = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/content', {
        method: 'POST',
        body: JSON.stringify(contentForm),
      });
      setContentForm({
        title: '',
        description: '',
        category: 'Planets',
        difficultyLevel: 'Explorer (9-11)',
        imageUrl: '',
        factHighlight: '',
        quizQuestion: '',
        isPublished: true,
      });
      loadContent();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleTogglePublish = async (item) => {
    await apiRequest(`/api/admin/content/${item._id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !item.isPublished }),
    });
    loadContent();
  };

  const handleDeleteContent = async (id) => {
    await apiRequest(`/api/admin/content/${id}`, { method: 'DELETE' });
    loadContent();
  };

  const handleFeedbackUpdate = async (id, updates) => {
    await apiRequest(`/api/admin/feedback/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    loadFeedback();
  };

  const handleToggleUserStatus = async (user) => {
    await apiRequest(`/api/admin/users/${user._id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    loadUsers();
  };

  const handleViewUser = async (id) => {
    const data = await apiRequest(`/api/admin/users/${id}`);
    setSelectedUserDetail(data);
  };

  const handleCreateBadge = async (e) => {
    e.preventDefault();
    await apiRequest('/api/admin/badges', {
      method: 'POST',
      body: JSON.stringify(badgeForm),
    });
    setBadgeForm({ title: '', subtitle: '', iconType: 'star', theme: 'amber' });
    loadMissionsAndBadges();
  };

  const handleCreateMission = async (e) => {
    e.preventDefault();
    await apiRequest('/api/admin/missions', {
      method: 'POST',
      body: JSON.stringify(missionForm),
    });
    setMissionForm({
      title: '',
      description: '',
      labName: 'Planet Lab',
      difficultyLevel: 'Easy',
      totalSteps: 3,
      rewardBadgeId: '',
    });
    loadMissionsAndBadges();
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#cbd5e1' } } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.12)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.12)' } },
    },
  };

  return (
    <div className="admin-page-wrap">
      <div className="container">
        <div className="admin-layout">
          <aside className="admin-sidebar" aria-label="Admin navigation">
            <div className="admin-sidebar-title">Admin Panel</div>
            <div className="admin-sidebar-sub">Vyom Drishti</div>
          <nav className="admin-nav-list">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-nav-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="admin-main">
          <div className="admin-header-bar">
            <h1 className="admin-page-title">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <button type="button" className="admin-btn-ghost" onClick={onBackToHome}>
              Back to Home
            </button>
          </div>

          {errorMsg && <div className="auth-error">{errorMsg}</div>}

          {activeTab === 'overview' && analytics && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Registered Kids</span>
                  <div className="admin-kpi-val">{analytics.overview.totalKids}</div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">New (7 Days)</span>
                  <div className="admin-kpi-val">{analytics.overview.newRegistrations}</div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Active Kids</span>
                  <div className="admin-kpi-val">{analytics.overview.activeUsers}</div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Experiments Run</span>
                  <div className="admin-kpi-val">{analytics.overview.totalExperiments}</div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Feedback Received</span>
                  <div className="admin-kpi-val">{analytics.overview.totalFeedback}</div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Published Content</span>
                  <div className="admin-kpi-val">{analytics.overview.publishedResources}</div>
                </div>
                <div className="admin-kpi-card" style={{ gridColumn: 'span 2' }}>
                  <span className="admin-kpi-label">Most Popular Lab</span>
                  <div className="admin-kpi-val">{analytics.overview.mostPopularLab}</div>
                </div>
              </div>

              <div className="admin-toolbar-row">
                <span className="admin-kpi-label">Registration Trend:</span>
                {['daily', 'weekly', 'monthly'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`admin-btn-ghost ${period === p ? 'is-active' : ''}`}
                    onClick={() => setPeriod(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="admin-charts-grid">
                <div className="admin-panel-card">
                  <h2 className="admin-panel-title">1. New Registrations Over Time</h2>
                  <div className="admin-chart-box">
                    <Line
                      options={chartOptions}
                      data={{
                        labels: analytics.charts.registrationsOverTime.map((r) => r.label),
                        datasets: [
                          {
                            label: 'New Users',
                            data: analytics.charts.registrationsOverTime.map((r) => r.count),
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59,130,246,0.18)',
                          },
                        ],
                      }}
                    />
                  </div>
                </div>

                <div className="admin-panel-card">
                  <h2 className="admin-panel-title">2. Active vs Inactive Users</h2>
                  <div className="admin-chart-box">
                    <Doughnut
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { labels: { color: '#cbd5e1' } } },
                      }}
                      data={{
                        labels: ['Active', 'Inactive'],
                        datasets: [
                          {
                            data: [
                              analytics.charts.activeVsInactive.active,
                              analytics.charts.activeVsInactive.inactive,
                            ],
                            backgroundColor: ['#10b981', '#64748b'],
                          },
                        ],
                      }}
                    />
                  </div>
                </div>

                <div className="admin-panel-card">
                  <h2 className="admin-panel-title">3. Experiments Per Lab</h2>
                  <div className="admin-chart-box">
                    <Bar
                      options={chartOptions}
                      data={{
                        labels: analytics.charts.experimentsPerLab.map((r) => r.lab),
                        datasets: [
                          {
                            label: 'Experiments',
                            data: analytics.charts.experimentsPerLab.map((r) => r.count),
                            backgroundColor: '#3b82f6',
                          },
                        ],
                      }}
                    />
                  </div>
                </div>

                <div className="admin-panel-card">
                  <h2 className="admin-panel-title">4. Popular Space Activities</h2>
                  <div className="admin-chart-box">
                    <Bar
                      options={chartOptions}
                      data={{
                        labels: analytics.charts.popularActivities.map((r) => r.activity),
                        datasets: [
                          {
                            label: 'Runs',
                            data: analytics.charts.popularActivities.map((r) => r.count),
                            backgroundColor: '#6366f1',
                          },
                        ],
                      }}
                    />
                  </div>
                </div>

                <div className="admin-panel-card">
                  <h2 className="admin-panel-title">5. Feedback Categories & Satisfaction</h2>
                  <div className="admin-chart-box">
                    <Bar
                      options={chartOptions}
                      data={{
                        labels: analytics.charts.feedbackCategories.map((r) => r.category),
                        datasets: [
                          {
                            label: 'Submissions',
                            data: analytics.charts.feedbackCategories.map((r) => r.count),
                            backgroundColor: '#0ea5e9',
                          },
                        ],
                      }}
                    />
                  </div>
                </div>

                <div className="admin-panel-card">
                  <h2 className="admin-panel-title">6. Most Requested Features</h2>
                  <div className="admin-chart-box">
                    <Bar
                      options={chartOptions}
                      data={{
                        labels: analytics.charts.mostRequestedFeatures.map((r) => r.title),
                        datasets: [
                          {
                            label: 'Requests',
                            data: analytics.charts.mostRequestedFeatures.map((r) => r.count),
                            backgroundColor: '#10b981',
                          },
                        ],
                      }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <div className="admin-panel-card">
              <div className="admin-toolbar-row">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Search kids by name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
                <button type="button" className="admin-btn-primary" onClick={loadUsers}>
                  Search
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Age Group</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td>{u.ageGroup}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className="admin-status-pill">
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-btn-ghost"
                            onClick={() => handleViewUser(u._id)}
                          >
                            View Profile
                          </button>{' '}
                          <button
                            type="button"
                            className="admin-btn-danger"
                            onClick={() => handleToggleUserStatus(u)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedUserDetail && (
                <div style={{ marginTop: '1rem' }}>
                  <h3 className="admin-panel-title">
                    {selectedUserDetail.user.name} — {selectedUserDetail.experiments.length} Experiments
                  </h3>
                </div>
              )}
            </div>
          )}

          {activeTab === 'learn-mgmt' && (
            <>
              <div className="admin-toolbar-row">
                <button
                  type="button"
                  className={`admin-btn-ghost ${learnSubTab === 'overview' ? 'is-active' : ''}`}
                  onClick={() => setLearnSubTab('overview')}
                >
                  Learning Overview
                </button>
                <button
                  type="button"
                  className={`admin-btn-ghost ${learnSubTab === 'updates' ? 'is-active' : ''}`}
                  onClick={() => setLearnSubTab('updates')}
                >
                  Space Updates
                </button>
                <button
                  type="button"
                  className={`admin-btn-ghost ${learnSubTab === 'modules' ? 'is-active' : ''}`}
                  onClick={() => setLearnSubTab('modules')}
                >
                  Manage Learning Modules
                </button>
              </div>

              {learnSubTab === 'overview' && (
                <AdminLearningOverview
                  spaceUpdates={spaceUpdates}
                  modules={modules}
                  onGoToUpdates={() => setLearnSubTab('updates')}
                  onGoToModules={() => setLearnSubTab('modules')}
                />
              )}

              {learnSubTab === 'updates' && (
                <ManageSpaceUpdates
                  spaceUpdates={spaceUpdates}
                  onAddUpdate={addSpaceUpdate}
                  onUpdateItem={updateSpaceUpdate}
                  onDeleteUpdate={deleteSpaceUpdate}
                  onTogglePublish={togglePublishUpdate}
                />
              )}

              {learnSubTab === 'modules' && (
                <ManageLearningModules
                  modules={modules}
                  onAddModule={addModule}
                  onUpdateModule={updateModule}
                  onDeleteModule={deleteModule}
                  onTogglePublishModule={togglePublishModule}
                  onSaveLesson={saveLesson}
                  onDeleteLesson={deleteLesson}
                  onMoveLesson={moveLessonOrder}
                />
              )}
            </>
          )}

          {activeTab === 'content' && (
            <>
              <form className="admin-panel-card" onSubmit={handleCreateContent}>
                <h2 className="admin-panel-title">Publish Space Knowledge</h2>
                <div className="admin-form-grid">
                  <input
                    className="admin-input"
                    required
                    placeholder="Title"
                    value={contentForm.title}
                    onChange={(e) => setContentForm((p) => ({ ...p, title: e.target.value }))}
                  />
                  <select
                    className="admin-select"
                    value={contentForm.category}
                    onChange={(e) => setContentForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    className="admin-select"
                    value={contentForm.difficultyLevel}
                    onChange={(e) =>
                      setContentForm((p) => ({ ...p, difficultyLevel: e.target.value }))
                    }
                  >
                    <option value="Beginner (6-8)">Beginner (6-8)</option>
                    <option value="Explorer (9-11)">Explorer (9-11)</option>
                    <option value="Cadet (12+)">Cadet (12+)</option>
                  </select>
                  <label className="admin-btn-ghost" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>Upload Image</span>
                    <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                  </label>
                </div>
                <div style={{ marginTop: '0.8rem' }}>
                  <textarea
                    className="admin-textarea"
                    required
                    placeholder="Child-friendly description..."
                    value={contentForm.description}
                    onChange={(e) =>
                      setContentForm((p) => ({ ...p, description: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-toolbar-row" style={{ marginTop: '0.8rem' }}>
                  <input
                    className="admin-input"
                    style={{ flex: 1 }}
                    placeholder="Fun space fact highlight (optional)"
                    value={contentForm.factHighlight}
                    onChange={(e) =>
                      setContentForm((p) => ({ ...p, factHighlight: e.target.value }))
                    }
                  />
                  <button type="submit" className="admin-btn-primary">
                    <Plus size={15} />
                    <span>Save & Publish</span>
                  </button>
                </div>
              </form>

              <div className="admin-panel-card">
                <h2 className="admin-panel-title">Knowledge Library ({contentItems.length})</h2>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contentItems.map((item) => (
                        <tr key={item._id}>
                          <td>{item.title}</td>
                          <td>{item.category}</td>
                          <td>
                            <span className="admin-status-pill">
                              {item.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="admin-btn-ghost"
                              onClick={() => handleTogglePublish(item)}
                            >
                              {item.isPublished ? 'Unpublish' : 'Publish'}
                            </button>{' '}
                            <button
                              type="button"
                              className="admin-btn-danger"
                              onClick={() => handleDeleteContent(item._id)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'experiments-mgmt' && <AdminExperimentManagement />}

          {activeTab === 'feedback' && (
            <div className="admin-panel-card">
              <h2 className="admin-panel-title">What Kids Want ({feedbackItems.length})</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Explorer</th>
                      <th>Category & Idea</th>
                      <th>Status</th>
                      <th>Reply</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feedbackItems.map((fb) => (
                      <tr key={fb._id}>
                        <td>{fb.userId?.name || 'Kid'}</td>
                        <td>
                          <strong>{fb.title}</strong> ({fb.category})
                          <br />
                          {fb.message}
                        </td>
                        <td>
                          <select
                            className="admin-select"
                            value={fb.status}
                            onChange={(e) =>
                              handleFeedbackUpdate(fb._id, { status: e.target.value })
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="under_review">Under Review</option>
                            <option value="planned">Planned</option>
                            <option value="implemented">Implemented</option>
                            <option value="declined">Declined</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-btn-ghost"
                            onClick={() => {
                              const reply = window.prompt(
                                `Reply to ${fb.userId?.name || 'Explorer'}:`,
                                fb.adminResponse || 'Thanks for this awesome space idea!'
                              );
                              if (reply !== null) {
                                handleFeedbackUpdate(fb._id, { adminResponse: reply });
                              }
                            }}
                          >
                            {fb.adminResponse ? 'Edit Reply' : 'Send Reply'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'experiments' && experimentsData && (
            <div className="admin-panel-card">
              <h2 className="admin-panel-title">Recent Kid Experiments</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Explorer</th>
                      <th>Lab</th>
                      <th>Activity</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {experimentsData.recentLogs.map((log) => (
                      <tr key={log._id}>
                        <td>{log.userId?.name || 'Explorer'}</td>
                        <td>{log.labName}</td>
                        <td>{log.activityTitle}</td>
                        <td>{new Date(log.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'missions' && (
            <div className="admin-charts-grid">
              <form className="admin-panel-card" onSubmit={handleCreateMission}>
                <h2 className="admin-panel-title">Create Mission</h2>
                <div className="admin-form-grid">
                  <input
                    className="admin-input"
                    required
                    placeholder="Mission title"
                    value={missionForm.title}
                    onChange={(e) => setMissionForm((p) => ({ ...p, title: e.target.value }))}
                  />
                  <select
                    className="admin-select"
                    value={missionForm.labName}
                    onChange={(e) => setMissionForm((p) => ({ ...p, labName: e.target.value }))}
                  >
                    <option value="Planet Lab">Planet Lab</option>
                    <option value="Satellite Lab">Satellite Lab</option>
                    <option value="Solar System Playground">Solar System Playground</option>
                    <option value="Rocket Builder">Rocket Builder</option>
                  </select>
                </div>
                <textarea
                  className="admin-textarea"
                  style={{ marginTop: '0.7rem' }}
                  required
                  placeholder="Mission description"
                  value={missionForm.description}
                  onChange={(e) =>
                    setMissionForm((p) => ({ ...p, description: e.target.value }))
                  }
                />
                <button
                  type="submit"
                  className="admin-btn-primary"
                  style={{ marginTop: '0.7rem' }}
                >
                  Create Mission
                </button>
              </form>

              <form className="admin-panel-card" onSubmit={handleCreateBadge}>
                <h2 className="admin-panel-title">Create Badge</h2>
                <div className="admin-form-grid">
                  <input
                    className="admin-input"
                    required
                    placeholder="Badge title"
                    value={badgeForm.title}
                    onChange={(e) => setBadgeForm((p) => ({ ...p, title: e.target.value }))}
                  />
                  <input
                    className="admin-input"
                    required
                    placeholder="Badge subtitle"
                    value={badgeForm.subtitle}
                    onChange={(e) => setBadgeForm((p) => ({ ...p, subtitle: e.target.value }))}
                  />
                </div>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  style={{ marginTop: '0.7rem' }}
                >
                  Create Badge
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}

