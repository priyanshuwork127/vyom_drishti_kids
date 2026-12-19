const DEMO_ADMIN_USER = {
  id: 'demo-admin-1',
  name: 'Mission Control Admin (Demo)',
  email: 'admin@vyomdrishti.edu',
  role: 'admin',
  avatar: 'commander',
  ageGroup: 'other',
  isActive: true,
};

const DEMO_KID_USER = {
  id: 'demo-kid-1',
  name: 'Aarav (Demo Explorer)',
  email: 'aarav@vyomdrishti.edu',
  role: 'kid',
  avatar: 'astronaut-blue',
  ageGroup: '9-11',
  isActive: true,
};

const demoState = {
  users: [
    {
      _id: 'demo-kid-1',
      name: 'Aarav (Demo Explorer)',
      email: 'aarav@vyomdrishti.edu',
      ageGroup: '9-11',
      isActive: true,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      _id: 'demo-kid-2',
      name: 'Maya',
      email: 'maya@vyomdrishti.edu',
      ageGroup: '6-8',
      isActive: true,
      createdAt: '2026-12-08T12:00:00.000Z',
    },
    {
      _id: 'demo-kid-3',
      name: 'Rohan',
      email: 'rohan@vyomdrishti.edu',
      ageGroup: '12-14',
      isActive: false,
      createdAt: '2026-11-18T09:30:00.000Z',
    },
  ],
  content: [
    {
      _id: 'demo-content-1',
      title: 'Why Does Mars Look Rusty Red?',
      description:
        'Mars is covered in iron oxide—the same kind of rust you see on old bicycles! Giant dust storms sweep across the Red Planet.',
      category: 'Planets',
      difficultyLevel: 'Beginner (6-8)',
      factHighlight: 'Olympus Mons on Mars is nearly three times taller than Mount Everest!',
      isPublished: true,
      createdAt: '2026-12-05T10:00:00.000Z',
    },
    {
      _id: 'demo-content-2',
      title: 'How Do Satellites Stay Up in Space?',
      description:
        'Satellites move sideways so fast (about 28,000 km/h for the ISS) that Earth curves away underneath them as they fall!',
      category: 'Satellites',
      difficultyLevel: 'Explorer (9-11)',
      factHighlight: 'Astronauts on the ISS see 16 sunrises and 16 sunsets every single day!',
      isPublished: true,
      createdAt: '2026-12-06T10:00:00.000Z',
    },
  ],
  feedback: [
    {
      _id: 'demo-fb-1',
      userId: { _id: 'demo-kid-1', name: 'Aarav (Demo Explorer)' },
      category: 'New planet or space topic',
      title: 'Add Pluto & Dwarf Planets',
      message: 'Can we explore Pluto and Ceres in Planet Lab too?',
      status: 'planned',
      adminResponse: 'Great idea! Dwarf planets are on our upcoming roadmap.',
      createdAt: '2026-12-10T11:00:00.000Z',
    },
    {
      _id: 'demo-fb-2',
      userId: { _id: 'demo-kid-2', name: 'Maya' },
      category: 'New experiment',
      title: 'Moon Jump Gravity Game',
      message: 'I want to see how high I can jump on Jupiter vs the Moon!',
      status: 'pending',
      adminResponse: '',
      createdAt: '2026-12-12T14:20:00.000Z',
    },
  ],
  experiments: [
    {
      _id: 'demo-exp-1',
      userId: { name: 'Aarav (Demo Explorer)' },
      labName: 'Planet Lab',
      activityTitle: 'Earth Gravity & Orbit Test',
      createdAt: '2026-12-15T10:15:00.000Z',
    },
    {
      _id: 'demo-exp-2',
      userId: { name: 'Maya' },
      labName: 'Rocket Builder',
      activityTitle: '2-Stage Kerolox Launch Check',
      createdAt: '2026-12-16T15:40:00.000Z',
    },
    {
      _id: 'demo-exp-3',
      userId: { name: 'Aarav (Demo Explorer)' },
      labName: 'Solar System Playground',
      activityTitle: 'Make Earth 5000x Heavier',
      createdAt: '2026-12-17T09:10:00.000Z',
    },
  ],
  missions: [
    {
      _id: 'demo-mission-1',
      title: 'Solar System Road Trip',
      description: 'Explore Mercury, Earth, and Mars in Planet Lab to see how gravity changes.',
      labName: 'Planet Lab',
      totalSteps: 3,
      completedSteps: 2,
      isCompleted: false,
    },
    {
      _id: 'demo-mission-2',
      title: 'Build a Launch-Ready Rocket',
      description: 'Use Rocket Builder to reach TWR ≥ 1.15 with a safe payload.',
      labName: 'Rocket Builder',
      totalSteps: 2,
      completedSteps: 2,
      isCompleted: true,
    },
  ],
  badges: [
    { _id: 'demo-badge-1', title: 'Planet Explorer', earned: true },
    { _id: 'demo-badge-2', title: 'Rocket Engineer', earned: true },
    { _id: 'demo-badge-3', title: 'Satellite Tracker', earned: false },
  ],
};

export function getDemoUserForToken(token) {
  if (token === 'demo-token-admin') return DEMO_ADMIN_USER;
  if (token === 'demo-token-kid') return DEMO_KID_USER;
  return null;
}

export async function handleDemoApiRequest(path, options = {}, token) {
  const method = (options.method || 'GET').toUpperCase();
  const body =
    options.body && typeof options.body === 'string'
      ? JSON.parse(options.body)
      : {};

  if (path === '/api/auth/me') {
    return { user: getDemoUserForToken(token) };
  }

  // Kid Demo Endpoints
  if (path === '/api/kid/dashboard') {
    return {
      profile: { name: DEMO_KID_USER.name, avatar: DEMO_KID_USER.avatar },
      stats: {
        totalExperiments: demoState.experiments.length,
        earnedBadgesCount: demoState.badges.filter((b) => b.earned).length,
        completedMissionsCount: demoState.missions.filter((m) => m.isCompleted).length,
      },
      missions: demoState.missions,
      latestDiscoveries: demoState.content.filter((c) => c.isPublished),
    };
  }
  if (path === '/api/kid/content') {
    return { items: demoState.content.filter((c) => c.isPublished) };
  }
  if (path === '/api/kid/badges') {
    return { items: demoState.badges };
  }
  if (path === '/api/kid/feedback' && method === 'GET') {
    return {
      items: demoState.feedback.filter((f) => f.userId._id === DEMO_KID_USER.id),
    };
  }
  if (path === '/api/kid/feedback' && method === 'POST') {
    const item = {
      _id: `demo-fb-${Date.now()}`,
      userId: { _id: DEMO_KID_USER.id, name: DEMO_KID_USER.name },
      category: body.category,
      title: body.title,
      message: body.message,
      status: 'pending',
      adminResponse: '',
      createdAt: new Date().toISOString(),
    };
    demoState.feedback.unshift(item);
    return { item };
  }
  if (path.startsWith('/api/kid/missions/') && path.endsWith('/progress')) {
    const id = path.split('/')[4];
    const m = demoState.missions.find((item) => item._id === id);
    if (m && m.completedSteps < m.totalSteps) {
      m.completedSteps += 1;
      m.isCompleted = m.completedSteps >= m.totalSteps;
    }
    return { progress: m };
  }

  // Admin Demo Endpoints
  if (path.startsWith('/api/admin/analytics')) {
    return {
      overview: {
        totalKids: demoState.users.length,
        newRegistrations: 2,
        activeUsers: demoState.users.filter((u) => u.isActive).length,
        totalExperiments: demoState.experiments.length,
        totalFeedback: demoState.feedback.length,
        publishedResources: demoState.content.filter((c) => c.isPublished).length,
        mostPopularLab: 'Planet Lab',
      },
      charts: {
        registrationsOverTime: [
          { label: '2026-12-01', count: 1 },
          { label: '2026-12-08', count: 1 },
          { label: '2026-12-15', count: 1 },
        ],
        activeVsInactive: {
          active: demoState.users.filter((u) => u.isActive).length,
          inactive: demoState.users.filter((u) => !u.isActive).length,
        },
        experimentsPerLab: [
          { lab: 'Planet Lab', count: 1 },
          { lab: 'Rocket Builder', count: 1 },
          { lab: 'Solar System Playground', count: 1 },
        ],
        popularActivities: [
          { activity: 'Earth Gravity & Orbit Test', count: 1 },
          { activity: '2-Stage Kerolox Launch Check', count: 1 },
          { activity: 'Make Earth 5000x Heavier', count: 1 },
        ],
        feedbackCategories: [
          { category: 'New planet or space topic', count: 1, avgRating: 5 },
          { category: 'New experiment', count: 1, avgRating: 5 },
        ],
        mostRequestedFeatures: [
          { title: 'Add Pluto & Dwarf Planets', count: 1 },
          { title: 'Moon Jump Gravity Game', count: 1 },
        ],
      },
    };
  }
  if (path.startsWith('/api/admin/users') && method === 'GET') {
    if (path !== '/api/admin/users' && !path.includes('?')) {
      const id = path.split('/').pop();
      const user = demoState.users.find((u) => u._id === id);
      return { user, experiments: demoState.experiments, progress: [] };
    }
    return { users: demoState.users };
  }
  if (path.startsWith('/api/admin/users/') && path.endsWith('/status')) {
    const id = path.split('/')[4];
    const u = demoState.users.find((item) => item._id === id);
    if (u) u.isActive = Boolean(body.isActive);
    return { user: u };
  }
  if (path === '/api/admin/content' && method === 'GET') {
    return { items: demoState.content };
  }
  if (path === '/api/admin/content' && method === 'POST') {
    const item = {
      _id: `demo-content-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
    };
    demoState.content.unshift(item);
    return { item };
  }
  if (path.startsWith('/api/admin/content/') && path.endsWith('/publish')) {
    const id = path.split('/')[4];
    const item = demoState.content.find((c) => c._id === id);
    if (item) item.isPublished = Boolean(body.isPublished);
    return { item };
  }
  if (path.startsWith('/api/admin/content/') && method === 'DELETE') {
    const id = path.split('/').pop();
    demoState.content = demoState.content.filter((c) => c._id !== id);
    return { message: 'Deleted' };
  }
  if (path === '/api/admin/feedback' && method === 'GET') {
    return { items: demoState.feedback };
  }
  if (path.startsWith('/api/admin/feedback/') && method === 'PATCH') {
    const id = path.split('/').pop();
    const fb = demoState.feedback.find((f) => f._id === id);
    if (fb) Object.assign(fb, body);
    return { item: fb };
  }
  if (path === '/api/admin/experiments') {
    return { recentLogs: demoState.experiments };
  }
  if (path === '/api/admin/missions' && method === 'GET') {
    return { missions: demoState.missions };
  }
  if (path === '/api/admin/missions' && method === 'POST') {
    const mission = { _id: `demo-mission-${Date.now()}`, ...body, completedSteps: 0, isCompleted: false };
    demoState.missions.unshift(mission);
    return { mission };
  }
  if (path === '/api/admin/badges' && method === 'GET') {
    return { badges: demoState.badges };
  }
  if (path === '/api/admin/badges' && method === 'POST') {
    const badge = { _id: `demo-badge-${Date.now()}`, ...body, earned: false };
    demoState.badges.unshift(badge);
    return { badge };
  }

  return {};
}

