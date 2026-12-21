import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  FlaskConical,
  GraduationCap,
  LogOut,
  MessageSquare,
  Orbit,
  Plus,
  Globe2,
  Satellite,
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
import AdminLearningOverview from '../components/admin-learn/AdminLearningOverview';
import ManageSpaceUpdates from '../components/admin-learn/ManageSpaceUpdates';
import ManageLearningModules from '../components/admin-learn/ManageLearningModules';
import AdminExperimentManagement from '../components/admin-experiments/AdminExperimentManagement';
import AdminSpaceCatalog from '../components/admin-catalog/AdminSpaceCatalog';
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
  { id: 'overview', label: 'Admin Dashboard', icon: BarChart3 },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'learn-mgmt', label: 'Learning Management', icon: GraduationCap },
  { id: 'experiments-mgmt', label: 'Experiment Management', icon: FlaskConical },
  { id: 'mission-management', label: 'Mission Management', icon: Orbit },
  { id: 'badge-management', label: 'Badge Management', icon: Award },
  { id: 'planet-catalog', label: 'Planet Catalog Management', icon: Globe2 },
  { id: 'satellite-catalog', label: 'Satellite Catalog Management', icon: Satellite },
  { id: 'feedback', label: 'Feedback Management', icon: MessageSquare },
  { id: 'content', label: 'Space Knowledge Management', icon: BookOpen },
  { id: 'experiments', label: 'Experiment Monitoring', icon: Activity },
  { id: 'rocket-catalog', label: 'Rocket Catalog Management', icon: Orbit },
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

export default function AdminDashboard({ onLogout }) {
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
  const [spaceUpdates, setSpaceUpdates] = useState([]);
  const [modules, setModules] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [editingContentId, setEditingContentId] = useState(null);
  const [editingMissionId, setEditingMissionId] = useState(null);
  const [editingBadgeId, setEditingBadgeId] = useState(null);
  const isMissionManagementTab = ['mission-management', 'badge-management'].includes(activeTab);
  const isCatalogTab = ['planet-catalog', 'satellite-catalog', 'rocket-catalog'].includes(activeTab);

  // Content form state
  const [contentForm, setContentForm] = useState({
    title: '',
    description: '',
    category: 'Planets',
    difficultyLevel: 'Explorer (9-11)',
    imageUrl: '',
    factHighlight: '',
    quizQuestion: '',
    quizOptions: [],
    quizAnswerIndex: 0,
    isPublished: true,
  });

  // Mission & Badge form state
  const [missionForm, setMissionForm] = useState({
    title: '',
    description: '',
    labName: 'Planet Lab',
    difficultyLevel: 'Easy',
    totalSteps: 3,
    pointsReward: 0,
    rewardBadgeId: '',
    isAssignedToAllKids: true,
    isActive: true,
  });
  const [badgeForm, setBadgeForm] = useState({
    title: '',
    subtitle: '',
    iconType: 'star',
    theme: 'amber',
  });

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest(`/api/admin/analytics?period=${period}`);
      setAnalytics(data);
    } catch (err) {
      setAnalytics(null);
      setErrorMsg(err.message || 'Failed to load analytics.');
    } finally {
      setIsLoading(false);
    }
  }, [period]);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest(
        `/api/admin/users?search=${encodeURIComponent(userSearch)}`
      );
      setUsers(data.users || []);
    } catch (err) {
      setUsers([]);
      setErrorMsg(err.message || 'Failed to load users.');
    } finally {
      setIsLoading(false);
    }
  }, [userSearch]);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest('/api/admin/content');
      setContentItems(data.items || []);
    } catch (err) {
      setContentItems([]);
      setErrorMsg(err.message || 'Failed to load space content.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadFeedback = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest('/api/admin/feedback');
      setFeedbackItems(data.items || []);
    } catch (err) {
      setFeedbackItems([]);
      setErrorMsg(err.message || 'Failed to load feedback.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadExperiments = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiRequest('/api/admin/experiments');
      setExperimentsData(data);
    } catch (err) {
      setExperimentsData(null);
      setErrorMsg(err.message || 'Failed to load experiment activity.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMissionsAndBadges = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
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
      setMissionsData({ missions: [], badges: [] });
      setErrorMsg(err.message || 'Failed to load missions and badges.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadLearning = useCallback(async () => {
    setIsLoading(true);
    try {
      const [updatesData, modulesData] = await Promise.all([
        apiRequest('/api/admin/learning/updates'),
        apiRequest('/api/admin/learning/modules'),
      ]);
      setSpaceUpdates((updatesData.items || []).map((item) => ({ ...item, id: item._id })));
      setModules((modulesData.items || []).map((module) => ({
        ...module,
        id: module._id,
        lessons: (module.lessons || []).map((lesson) => ({ ...lesson, id: lesson.id || lesson._id })),
      })));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load learning content.');
      setSpaceUpdates([]);
      setModules([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setErrorMsg('');
    setSuccessMsg('');
    if (activeTab === 'overview') loadAnalytics();
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'content') loadContent();
    if (activeTab === 'feedback') loadFeedback();
    if (activeTab === 'experiments') loadExperiments();
    if (isMissionManagementTab) loadMissionsAndBadges();
    if (activeTab === 'learn-mgmt') loadLearning();
  }, [
    activeTab,
    isMissionManagementTab,
    loadAnalytics,
    loadUsers,
    loadContent,
    loadFeedback,
    loadExperiments,
    loadMissionsAndBadges,
    loadLearning,
  ]);

  const runAdminAction = async (action, successMessage, refresh) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await action();
      if (refresh) await refresh();
      setSuccessMsg(successMessage);
      return true;
    } catch (err) {
      setErrorMsg(err.message || 'The action could not be completed.');
      return false;
    }
  };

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
      setSuccessMsg('Image uploaded.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateContent = async (e) => {
    e.preventDefault();
    await runAdminAction(async () => {
      await apiRequest(
        editingContentId ? `/api/admin/content/${editingContentId}` : '/api/admin/content',
        {
          method: editingContentId ? 'PUT' : 'POST',
          body: JSON.stringify(contentForm),
        }
      );
      setContentForm({
        title: '',
        description: '',
        category: 'Planets',
        difficultyLevel: 'Explorer (9-11)',
        imageUrl: '',
        factHighlight: '',
        quizQuestion: '',
        quizOptions: [],
        quizAnswerIndex: 0,
        isPublished: true,
      });
      setEditingContentId(null);
    }, editingContentId ? 'Space content updated.' : 'Space content created.', loadContent);
  };

  const handleTogglePublish = async (item) => {
    return runAdminAction(
      () => apiRequest(`/api/admin/content/${item._id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !item.isPublished }),
      }),
      item.isPublished ? 'Content unpublished.' : 'Content published.',
      loadContent
    );
  };

  const handleDeleteContent = async (id) => {
    if (!window.confirm('Delete this space content record?')) return;
    return runAdminAction(
      () => apiRequest(`/api/admin/content/${id}`, { method: 'DELETE' }),
      'Space content deleted.',
      loadContent
    );
  };

  const handleFeedbackUpdate = async (id, updates) => {
    return runAdminAction(
      () => apiRequest(`/api/admin/feedback/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      }),
      'Feedback updated.',
      loadFeedback
    );
  };

  const handleDeleteFeedback = async (id) => {
    if (!window.confirm('Delete this feedback record?')) return;
    return runAdminAction(
      () => apiRequest(`/api/admin/feedback/${id}`, { method: 'DELETE' }),
      'Feedback deleted.',
      loadFeedback
    );
  };

  const handleToggleUserStatus = async (user) => {
    return runAdminAction(
      () => apiRequest(`/api/admin/users/${user._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !user.isActive }),
      }),
      user.isActive ? 'Kid account deactivated.' : 'Kid account activated.',
      loadUsers
    );
  };

  const handleViewUser = async (id) => {
    return runAdminAction(async () => {
      const data = await apiRequest(`/api/admin/users/${id}`);
      setSelectedUserDetail(data);
    }, 'Kid profile loaded.');
  };

  const handleCreateBadge = async (e) => {
    e.preventDefault();
    await runAdminAction(async () => {
      await apiRequest(
        editingBadgeId ? `/api/admin/badges/${editingBadgeId}` : '/api/admin/badges',
        {
          method: editingBadgeId ? 'PUT' : 'POST',
          body: JSON.stringify(badgeForm),
        }
      );
      setBadgeForm({ title: '', subtitle: '', iconType: 'star', theme: 'amber' });
      setEditingBadgeId(null);
    }, editingBadgeId ? 'Badge updated.' : 'Badge created.', loadMissionsAndBadges);
  };

  const handleCreateMission = async (e) => {
    e.preventDefault();
    await runAdminAction(async () => {
      await apiRequest(
        editingMissionId ? `/api/admin/missions/${editingMissionId}` : '/api/admin/missions',
        {
          method: editingMissionId ? 'PUT' : 'POST',
          body: JSON.stringify(missionForm),
        }
      );
      setMissionForm({
        title: '',
        description: '',
        labName: 'Planet Lab',
        difficultyLevel: 'Easy',
        totalSteps: 3,
        pointsReward: 0,
        rewardBadgeId: '',
        isAssignedToAllKids: true,
        isActive: true,
      });
      setEditingMissionId(null);
    }, editingMissionId ? 'Mission updated.' : 'Mission created.', loadMissionsAndBadges);
  };

  const handleDeleteMission = async (id) => {
    if (!window.confirm('Archive this mission? Existing progress will be preserved.')) return;
    return runAdminAction(
      () => apiRequest(`/api/admin/missions/${id}`, { method: 'DELETE' }),
      'Mission archived; existing progress was preserved.',
      loadMissionsAndBadges
    );
  };

  const handleDeleteBadge = async (id) => {
    if (!window.confirm('Delete this badge? Badges already used by missions or earned by kids cannot be deleted.')) return;
    return runAdminAction(
      () => apiRequest(`/api/admin/badges/${id}`, { method: 'DELETE' }),
      'Badge deleted.',
      loadMissionsAndBadges
    );
  };

  const handleAddSpaceUpdate = (payload) => runAdminAction(
    () => apiRequest('/api/admin/learning/updates', { method: 'POST', body: JSON.stringify(payload) }),
    'Space update saved to MongoDB.',
    loadLearning
  );

  const handleUpdateSpaceUpdate = (id, payload) => runAdminAction(
    () => apiRequest(`/api/admin/learning/updates/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    'Space update saved to MongoDB.',
    loadLearning
  );

  const handleDeleteSpaceUpdate = (id) => runAdminAction(
    () => apiRequest(`/api/admin/learning/updates/${id}`, { method: 'DELETE' }),
    'Space update deleted.',
    loadLearning
  );

  const handleToggleSpaceUpdate = (id) => {
    const item = spaceUpdates.find((update) => update.id === id);
    if (!item) return;
    return runAdminAction(
      () => apiRequest(`/api/admin/learning/updates/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ status: item.status === 'published' ? 'draft' : 'published' }),
      }),
      item.status === 'published' ? 'Space update unpublished.' : 'Space update published.',
      loadLearning
    );
  };

  const handleAddModule = (payload) => runAdminAction(
    () => apiRequest('/api/admin/learning/modules', { method: 'POST', body: JSON.stringify(payload) }),
    'Learning module created.',
    loadLearning
  );

  const handleUpdateModule = (id, payload) => runAdminAction(
    () => apiRequest(`/api/admin/learning/modules/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    'Learning module updated.',
    loadLearning
  );

  const handleDeleteModule = (id) => runAdminAction(
    () => apiRequest(`/api/admin/learning/modules/${id}`, { method: 'DELETE' }),
    'Learning module deleted.',
    loadLearning
  );

  const handleToggleModule = (id) => {
    const module = modules.find((item) => item.id === id);
    if (!module) return;
    return runAdminAction(
      () => apiRequest(`/api/admin/learning/modules/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ status: module.status === 'published' ? 'draft' : 'published' }),
      }),
      module.status === 'published' ? 'Module unpublished.' : 'Module published.',
      loadLearning
    );
  };

  const handleSaveLesson = (moduleId, lesson) => {
    const isEditing = Boolean(lesson.id);
    const path = `/api/admin/learning/modules/${moduleId}/lessons${isEditing ? `/${lesson.id}` : ''}`;
    return runAdminAction(
      () => apiRequest(path, { method: isEditing ? 'PUT' : 'POST', body: JSON.stringify(lesson) }),
      isEditing ? 'Lesson updated.' : 'Lesson created.',
      loadLearning
    );
  };

  const handleDeleteLesson = (moduleId, lessonId) => runAdminAction(
    () => apiRequest(`/api/admin/learning/modules/${moduleId}/lessons/${lessonId}`, { method: 'DELETE' }),
    'Lesson deleted.',
    loadLearning
  );

  const handleMoveLesson = (moduleId, lessonId, direction) => {
    const module = modules.find((item) => item.id === moduleId);
    if (!module) return;
    const lessonIds = [...module.lessons].sort((a, b) => a.order - b.order).map((lesson) => lesson.id);
    const currentIndex = lessonIds.indexOf(lessonId);
    const targetIndex = currentIndex + (direction === 'up' ? -1 : 1);
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= lessonIds.length) return;
    [lessonIds[currentIndex], lessonIds[targetIndex]] = [lessonIds[targetIndex], lessonIds[currentIndex]];
    return runAdminAction(
      () => apiRequest(`/api/admin/learning/modules/${moduleId}/lessons/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ lessonIds }),
      }),
      'Lesson order saved.',
      loadLearning
    );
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
          <button type="button" className="admin-nav-btn admin-logout-btn" onClick={onLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </aside>

        <main className="admin-main" id="admin-main-content" tabIndex={-1}>
          <div className="admin-header-bar">
            <h1 className="admin-page-title">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <button type="button" className="admin-btn-ghost admin-header-logout" onClick={onLogout}>
              <LogOut size={15} aria-hidden="true" />
              Logout
            </button>
          </div>

          {errorMsg && <div className="auth-error">{errorMsg}</div>}
          {successMsg && <div className="admin-success-message" role="status">{successMsg}</div>}
          {isLoading && <div className="admin-loading-message" role="status">Loading records from MongoDB…</div>}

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
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Missions</span>
                  <div className="admin-kpi-val">{analytics.overview.totalMissions ?? 0}</div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Completed Missions</span>
                  <div className="admin-kpi-val">{analytics.overview.completedMissions ?? 0}</div>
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
              <div className="admin-panel-card">
                <h2 className="admin-panel-title">Recent Activity</h2>
                {(analytics.recentActivity || []).length === 0 ? (
                  <p>No saved experiment activity yet.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead><tr><th>Explorer</th><th>Lab</th><th>Activity</th><th>Date</th></tr></thead>
                      <tbody>{analytics.recentActivity.map((item) => (
                        <tr key={item.id}>
                          <td>{item.user}</td><td>{item.labName}</td><td>{item.activityTitle}</td>
                          <td>{new Date(item.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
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
                  onAddUpdate={handleAddSpaceUpdate}
                  onUpdateItem={handleUpdateSpaceUpdate}
                  onDeleteUpdate={handleDeleteSpaceUpdate}
                  onTogglePublish={handleToggleSpaceUpdate}
                />
              )}

              {learnSubTab === 'modules' && (
                <ManageLearningModules
                  modules={modules}
                  onAddModule={handleAddModule}
                  onUpdateModule={handleUpdateModule}
                  onDeleteModule={handleDeleteModule}
                  onTogglePublishModule={handleToggleModule}
                  onSaveLesson={handleSaveLesson}
                  onDeleteLesson={handleDeleteLesson}
                  onMoveLesson={handleMoveLesson}
                />
              )}
            </>
          )}

          {isCatalogTab && (
            <AdminSpaceCatalog
              key={activeTab}
              initialKind={activeTab === 'planet-catalog' ? 'planet' : activeTab === 'satellite-catalog' ? 'satellite' : 'rocket-body'}
            />
          )}

          {activeTab === 'content' && (
            <>
              <form className="admin-panel-card" onSubmit={handleCreateContent}>
                <h2 className="admin-panel-title">{editingContentId ? 'Edit Space Knowledge' : 'Publish Space Knowledge'}</h2>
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
                  <button type="submit" className="admin-btn-primary" disabled={isLoading}>
                    <Plus size={15} />
                    <span>{editingContentId ? 'Save Changes' : 'Save & Publish'}</span>
                  </button>
                  {editingContentId && (
                    <button type="button" className="admin-btn-ghost" onClick={() => {
                      setEditingContentId(null);
                      setContentForm({ title: '', description: '', category: 'Planets', difficultyLevel: 'Explorer (9-11)', imageUrl: '', factHighlight: '', quizQuestion: '', quizOptions: [], quizAnswerIndex: 0, isPublished: true });
                    }}>Cancel Edit</button>
                  )}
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
                              onClick={() => {
                                setEditingContentId(item._id);
                                setContentForm({
                                  title: item.title || '',
                                  description: item.description || '',
                                  category: item.category || 'Planets',
                                  difficultyLevel: item.difficultyLevel || 'Explorer (9-11)',
                                  imageUrl: item.imageUrl || '',
                                  factHighlight: item.factHighlight || '',
                                  quizQuestion: item.quizQuestion || '',
                                  quizOptions: item.quizOptions || [],
                                  quizAnswerIndex: item.quizAnswerIndex || 0,
                                  isPublished: item.isPublished,
                                });
                              }}
                            >Edit</button>{' '}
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
                          <button
                            type="button"
                            className="admin-btn-danger"
                            onClick={() => handleDeleteFeedback(fb._id)}
                            aria-label={`Delete feedback from ${fb.userId?.name || 'Explorer'}`}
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

          {isMissionManagementTab && (
            <>
              <div className="admin-charts-grid">
                {activeTab === 'mission-management' && (
                <form className="admin-panel-card" onSubmit={handleCreateMission}>
                  <h2 className="admin-panel-title">{editingMissionId ? 'Edit Mission' : 'Create Mission'}</h2>
                  <div className="admin-form-grid">
                    <input className="admin-input" required maxLength={100} placeholder="Mission title" value={missionForm.title} onChange={(e) => setMissionForm((p) => ({ ...p, title: e.target.value }))} />
                    <select className="admin-select" value={missionForm.labName} onChange={(e) => setMissionForm((p) => ({ ...p, labName: e.target.value }))}>
                      <option value="Planet Lab">Planet Lab</option>
                      <option value="Satellite Lab">Satellite Lab</option>
                      <option value="Solar System Playground">Solar System Playground</option>
                      <option value="Rocket Builder">Rocket Builder</option>
                      <option value="Space Knowledge Centre">Space Knowledge Centre</option>
                    </select>
                    <select className="admin-select" value={missionForm.difficultyLevel} onChange={(e) => setMissionForm((p) => ({ ...p, difficultyLevel: e.target.value }))}>
                      <option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Explorer Pro">Explorer Pro</option>
                    </select>
                    <input className="admin-input" type="number" min="1" max="10" required value={missionForm.totalSteps} onChange={(e) => setMissionForm((p) => ({ ...p, totalSteps: Number(e.target.value) }))} aria-label="Mission steps" />
                    <input className="admin-input" type="number" min="0" max="10000" step="1" required value={missionForm.pointsReward} onChange={(e) => setMissionForm((p) => ({ ...p, pointsReward: Number(e.target.value) }))} aria-label="Mission reward points" />
                    <select className="admin-select" value={missionForm.rewardBadgeId || ''} onChange={(e) => setMissionForm((p) => ({ ...p, rewardBadgeId: e.target.value }))}>
                      <option value="">No reward badge</option>
                      {missionsData.badges.map((badge) => <option key={badge._id} value={badge._id}>{badge.title}</option>)}
                    </select>
                  </div>
                  <textarea className="admin-textarea" style={{ marginTop: '0.7rem' }} required maxLength={600} placeholder="Mission description" value={missionForm.description} onChange={(e) => setMissionForm((p) => ({ ...p, description: e.target.value }))} />
                  <div className="admin-toolbar-row" style={{ marginTop: '0.7rem' }}>
                    <button type="submit" className="admin-btn-primary" disabled={isLoading}>{editingMissionId ? 'Save Mission' : 'Create Mission'}</button>
                    {editingMissionId && <button type="button" className="admin-btn-ghost" onClick={() => { setEditingMissionId(null); setMissionForm({ title: '', description: '', labName: 'Planet Lab', difficultyLevel: 'Easy', totalSteps: 3, pointsReward: 0, rewardBadgeId: '', isAssignedToAllKids: true, isActive: true }); }}>Cancel</button>}
                  </div>
                </form>
                )}

                {activeTab === 'badge-management' && (
                <form className="admin-panel-card" onSubmit={handleCreateBadge}>
                  <h2 className="admin-panel-title">{editingBadgeId ? 'Edit Badge' : 'Create Badge'}</h2>
                  <div className="admin-form-grid">
                    <input className="admin-input" required maxLength={60} placeholder="Badge title" value={badgeForm.title} onChange={(e) => setBadgeForm((p) => ({ ...p, title: e.target.value }))} />
                    <input className="admin-input" required maxLength={160} placeholder="Badge subtitle" value={badgeForm.subtitle} onChange={(e) => setBadgeForm((p) => ({ ...p, subtitle: e.target.value }))} />
                    <select className="admin-select" value={badgeForm.iconType} onChange={(e) => setBadgeForm((p) => ({ ...p, iconType: e.target.value }))}>
                      {['planet', 'satellite', 'flask', 'star', 'rocket'].map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                    <select className="admin-select" value={badgeForm.theme} onChange={(e) => setBadgeForm((p) => ({ ...p, theme: e.target.value }))}>
                      {['amber', 'blue', 'coral', 'purple', 'cyan'].map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                  </div>
                  <div className="admin-toolbar-row" style={{ marginTop: '0.7rem' }}>
                    <button type="submit" className="admin-btn-primary" disabled={isLoading}>{editingBadgeId ? 'Save Badge' : 'Create Badge'}</button>
                    {editingBadgeId && <button type="button" className="admin-btn-ghost" onClick={() => { setEditingBadgeId(null); setBadgeForm({ title: '', subtitle: '', iconType: 'star', theme: 'amber' }); }}>Cancel</button>}
                  </div>
                </form>
                )}
              </div>

              {activeTab === 'mission-management' && (
              <div className="admin-panel-card">
                <h2 className="admin-panel-title">Missions</h2>
                {missionsData.missions.length === 0 ? <p>No mission records found.</p> : (
                  <div className="admin-table-wrap"><table className="admin-table">
                    <thead><tr><th>Title</th><th>Lab</th><th>Reward</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>{missionsData.missions.map((mission) => (
                      <tr key={mission._id}>
                        <td>{mission.title}</td><td>{mission.labName}</td><td>{mission.rewardBadgeId?.title || '—'}</td><td>{mission.isActive ? 'Active' : 'Archived'}</td>
                        <td><div className="admin-toolbar-row">
                          <button type="button" className="admin-btn-ghost" onClick={() => { setEditingMissionId(mission._id); setMissionForm({ title: mission.title, description: mission.description, labName: mission.labName, difficultyLevel: mission.difficultyLevel, totalSteps: mission.totalSteps, pointsReward: mission.pointsReward || 0, rewardBadgeId: mission.rewardBadgeId?._id || '', isAssignedToAllKids: mission.isAssignedToAllKids, isActive: mission.isActive }); }}>Edit</button>
                          {mission.isActive && <button type="button" className="admin-btn-danger" onClick={() => handleDeleteMission(mission._id)}>Archive</button>}
                        </div></td>
                      </tr>
                    ))}</tbody>
                  </table></div>
                )}
              </div>
              )}

              {activeTab === 'badge-management' && (
              <div className="admin-panel-card">
                <h2 className="admin-panel-title">Badges</h2>
                {missionsData.badges.length === 0 ? <p>No badge records found.</p> : (
                  <div className="admin-table-wrap"><table className="admin-table">
                    <thead><tr><th>Title</th><th>Subtitle</th><th>Icon</th><th>Theme</th><th>Actions</th></tr></thead>
                    <tbody>{missionsData.badges.map((badge) => (
                      <tr key={badge._id}>
                        <td>{badge.title}</td><td>{badge.subtitle}</td><td>{badge.iconType}</td><td>{badge.theme}</td>
                        <td><div className="admin-toolbar-row">
                          <button type="button" className="admin-btn-ghost" onClick={() => { setEditingBadgeId(badge._id); setBadgeForm({ title: badge.title, subtitle: badge.subtitle, iconType: badge.iconType, theme: badge.theme }); }}>Edit</button>
                          <button type="button" className="admin-btn-danger" onClick={() => handleDeleteBadge(badge._id)} aria-label={`Delete ${badge.title}`}><Trash2 size={13} /></button>
                        </div></td>
                      </tr>
                    ))}</tbody>
                  </table></div>
                )}
              </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
    </div>
  );
}

