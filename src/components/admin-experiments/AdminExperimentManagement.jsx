import { useMemo, useState } from 'react';
import { Edit3, Eye, Globe, Plus, Trash2 } from 'lucide-react';
import { EXPERIMENT_CATEGORIES } from '../../data/experimentsDemoData';
import { useExperiments } from '../../context/ExperimentContext';
import ExperimentEditor from './ExperimentEditor';
import ExperimentPreview from './ExperimentPreview';

export default function AdminExperimentManagement() {
  const {
    experiments,
    addExperiment,
    updateExperiment,
    deleteExperiment,
    togglePublishExperiment,
  } = useExperiments();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);

  const stats = useMemo(() => {
    const published = experiments.filter((e) => e.status === 'published').length;
    const draft = experiments.filter((e) => e.status !== 'published').length;
    return {
      total: experiments.length,
      published,
      draft,
      categories: EXPERIMENT_CATEGORIES.length,
    };
  }, [experiments]);

  const filtered = useMemo(
    () =>
      experiments.filter((exp) => {
        if (categoryFilter !== 'all' && exp.categoryId !== categoryFilter) return false;
        if (statusFilter !== 'all' && exp.status !== statusFilter) return false;
        return true;
      }),
    [experiments, categoryFilter, statusFilter]
  );

  const handleSave = (formData) => {
    if (editingItem) {
      updateExperiment(editingItem.id, formData);
    } else {
      addExperiment(formData);
    }
    setIsEditing(false);
    setEditingItem(null);
  };

  return (
    <div>
      <div className="admin-panel-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, color: '#fff' }}>Experiment Catalogue Management</h2>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Create, edit, preview, publish, or unpublish experiments (frontend React state demo).
            </p>
          </div>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => {
              setEditingItem(null);
              setPreviewItem(null);
              setIsEditing(true);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add Experiment</span>
          </button>
        </div>

        <div className="admin-kpi-grid" style={{ marginBottom: '1rem' }}>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Total Experiments</span>
            <strong className="admin-kpi-value">{stats.total}</strong>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Published (Live for Kids)</span>
            <strong className="admin-kpi-value">{stats.published}</strong>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Drafts (Hidden)</span>
            <strong className="admin-kpi-value">{stats.draft}</strong>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Categories</span>
            <strong className="admin-kpi-value">{stats.categories}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-select"
          >
            <option value="all">All 4 Categories</option>
            {EXPERIMENT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-select"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Difficulty</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((exp) => {
                const cat = EXPERIMENT_CATEGORIES.find((c) => c.id === exp.categoryId);
                return (
                  <tr key={exp.id}>
                    <td>
                      <strong>{exp.title}</strong>
                      {exp.featured && (
                        <span className="admin-status-pill" style={{ marginLeft: 8 }}>
                          Featured
                        </span>
                      )}
                    </td>
                    <td>{cat?.title || exp.categoryId}</td>
                    <td>{exp.difficulty}</td>
                    <td>{exp.estimatedDuration}</td>
                    <td>
                      <span className="admin-status-pill">
                        {exp.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          onClick={() => {
                            setIsEditing(false);
                            setPreviewItem(exp);
                          }}
                          title="Preview"
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          onClick={() => {
                            setPreviewItem(null);
                            setEditingItem(exp);
                            setIsEditing(true);
                          }}
                          title="Edit"
                        >
                          <Edit3 size={14} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          onClick={() => togglePublishExperiment(exp.id)}
                          title={exp.status === 'published' ? 'Unpublish' : 'Publish'}
                        >
                          <Globe size={14} aria-hidden="true" />
                          <span>{exp.status === 'published' ? 'Unpublish' : 'Publish'}</span>
                        </button>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          onClick={() => deleteExperiment(exp.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isEditing && (
        <ExperimentEditor
          key={editingItem?.id || 'new-experiment'}
          initialExperiment={editingItem}
          onSave={handleSave}
          onCancel={() => {
            setIsEditing(false);
            setEditingItem(null);
          }}
        />
      )}

      {previewItem && !isEditing && (
        <ExperimentPreview
          experiment={previewItem}
          onClose={() => setPreviewItem(null)}
        />
      )}
    </div>
  );
}

