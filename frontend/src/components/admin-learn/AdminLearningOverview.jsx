import { BookOpen, FileText, Layers } from 'lucide-react';

export default function AdminLearningOverview({
  spaceUpdates,
  modules,
  onGoToUpdates,
  onGoToModules,
}) {
  const publishedUpdatesCount = spaceUpdates.filter((u) => u.status === 'published').length;
  const draftUpdatesCount = spaceUpdates.filter((u) => u.status !== 'published').length;

  const totalModulesCount = modules.length;
  const draftModulesCount = modules.filter((m) => m.status !== 'published').length;

  const allLessons = modules.flatMap((m) => m.lessons || []);
  const totalLessonsCount = allLessons.length;
  const draftLessonsCount = allLessons.filter((l) => l.status !== 'published').length;
  const totalDrafts = draftUpdatesCount + draftModulesCount + draftLessonsCount;

  const recentItems = [
    ...spaceUpdates.map((u) => ({
      id: u.id,
      title: u.title,
      kind: 'Space Update',
      status: u.status,
      date: u.publicationDate,
    })),
    ...modules.map((m) => ({
      id: m.id,
      title: m.title,
      kind: 'Learning Module',
      status: m.status,
      date: m.updatedAt || '2026-12-10',
    })),
  ]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 6);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Published Space Updates</span>
          <div className="admin-kpi-val">{publishedUpdatesCount}</div>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Learning Modules</span>
          <div className="admin-kpi-val">{totalModulesCount}</div>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Total Lessons</span>
          <div className="admin-kpi-val">{totalLessonsCount}</div>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Draft Content</span>
          <div className="admin-kpi-val">{totalDrafts}</div>
        </div>
      </div>

      <div className="admin-toolbar-row">
        <button type="button" className="admin-btn-primary" onClick={onGoToUpdates}>
          <FileText size={15} />
          <span>Manage Space Updates</span>
        </button>
        <button type="button" className="admin-btn-primary" onClick={onGoToModules}>
          <Layers size={15} />
          <span>Manage Learning Modules</span>
        </button>
      </div>

      <div className="admin-panel-card">
        <h3 className="admin-panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={17} />
          <span>Recently Updated Content (Demo Prototype)</span>
        </h3>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.kind}</td>
                  <td>
                    <span className="admin-status-pill">{item.status}</span>
                  </td>
                  <td>{item.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

