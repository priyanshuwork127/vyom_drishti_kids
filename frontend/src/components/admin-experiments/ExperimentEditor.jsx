import { useState } from 'react';
import { Save, Upload, X } from 'lucide-react';
import {
  EXPERIMENT_CATEGORIES,
  EXPERIMENT_DIFFICULTIES,
  WORKSPACE_TYPES,
} from '../../data/experimentsDemoData';

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export default function ExperimentEditor({ initialExperiment, onSave, onCancel }) {
  const [title, setTitle] = useState(initialExperiment?.title || '');
  const [categoryId, setCategoryId] = useState(
    initialExperiment?.categoryId || EXPERIMENT_CATEGORIES[0].id
  );
  const [workspaceType, setWorkspaceType] = useState(
    initialExperiment?.workspaceType || WORKSPACE_TYPES[0].id
  );
  const [shortDescription, setShortDescription] = useState(
    initialExperiment?.shortDescription || ''
  );
  const [objective, setObjective] = useState(initialExperiment?.objective || '');
  const [instructionsText, setInstructionsText] = useState(
    (initialExperiment?.instructions || []).join('\n')
  );
  const [difficulty, setDifficulty] = useState(
    initialExperiment?.difficulty || EXPERIMENT_DIFFICULTIES[0]
  );
  const [estimatedDuration, setEstimatedDuration] = useState(
    initialExperiment?.estimatedDuration || '8 min'
  );
  const [featured, setFeatured] = useState(Boolean(initialExperiment?.featured));
  const [status, setStatus] = useState(initialExperiment?.status || 'draft');
  const [coverImageUrl, setCoverImageUrl] = useState(initialExperiment?.coverImageUrl || '');
  const [errorMsg, setErrorMsg] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMsg('Please choose a PNG, JPEG, WEBP, or GIF image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImageUrl(reader.result);
        setErrorMsg('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !shortDescription.trim() || !objective.trim()) {
      setErrorMsg('Title, Short Description, and Objective are required.');
      return;
    }

    const instructions = instructionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (instructions.length === 0) {
      setErrorMsg('Please add at least one instruction step (one per line).');
      return;
    }

    onSave({
      title: title.trim(),
      categoryId,
      workspaceType,
      shortDescription: shortDescription.trim(),
      objective: objective.trim(),
      instructions,
      difficulty,
      estimatedDuration: estimatedDuration.trim() || '8 min',
      featured,
      status,
      coverImageUrl,
    });
  };

  return (
    <form className="admin-panel-card" onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, color: '#fff' }}>
          {initialExperiment ? 'Edit Experiment' : 'Create New Experiment'}
        </h3>
        <button type="button" className="admin-btn-secondary" onClick={onCancel}>
          <X size={15} aria-hidden="true" />
          <span>Cancel</span>
        </button>
      </div>

      {errorMsg && (
        <p style={{ color: '#fda4af', fontWeight: 700, marginBottom: '0.85rem' }}>{errorMsg}</p>
      )}

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Experiment Title *</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Test Moon Gravity"
            required
          />
        </label>

        <label className="admin-field">
          <span>Category *</span>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {EXPERIMENT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.title}
              </option>
            ))}
          </select>
        </label>

        <label className="admin-field">
          <span>Simulation Workspace</span>
          <select value={workspaceType} onChange={(e) => setWorkspaceType(e.target.value)}>
            {WORKSPACE_TYPES.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
              </option>
            ))}
          </select>
        </label>

        <label className="admin-field">
          <span>Difficulty Level</span>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            {EXPERIMENT_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="admin-field">
          <span>Estimated Duration</span>
          <input
            type="text"
            value={estimatedDuration}
            onChange={(e) => setEstimatedDuration(e.target.value)}
            placeholder="e.g. 8 min"
          />
        </label>

        <label className="admin-field">
          <span>Publication Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="draft">Draft (Hidden from Kids)</option>
            <option value="published">Published (Visible to Kids)</option>
          </select>
        </label>
      </div>

      <label className="admin-field" style={{ marginTop: '0.85rem' }}>
        <span>Short Description *</span>
        <textarea
          rows={2}
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Child-friendly summary shown on the experiment card..."
          required
        />
      </label>

      <label className="admin-field" style={{ marginTop: '0.85rem' }}>
        <span>Experiment Objective *</span>
        <textarea
          rows={2}
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
          placeholder="What will children discover by running this experiment?"
          required
        />
      </label>

      <label className="admin-field" style={{ marginTop: '0.85rem' }}>
        <span>Instructions (one step per line) *</span>
        <textarea
          rows={4}
          value={instructionsText}
          onChange={(e) => setInstructionsText(e.target.value)}
          placeholder={'Step 1: Pick a planet...\nStep 2: Move the mass slider...'}
          required
        />
      </label>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginTop: '0.95rem' }}>
        <label className="admin-btn-secondary" style={{ cursor: 'pointer' }}>
          <Upload size={15} aria-hidden="true" />
          <span>Upload Cover Image</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
        </label>

        {coverImageUrl && (
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => setCoverImageUrl('')}
          >
            Remove Cover Image
          </button>
        )}

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#e2e8f0', fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          <span>Mark as Featured Experiment</span>
        </label>
      </div>

      {coverImageUrl && (
        <div style={{ marginTop: '0.85rem' }}>
          <img
            src={coverImageUrl}
            alt="Cover preview"
            style={{ maxWidth: 260, maxHeight: 140, borderRadius: 12, objectFit: 'cover' }}
          />
        </div>
      )}

      <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.75rem' }}>
        <button type="submit" className="admin-btn-primary">
          <Save size={15} aria-hidden="true" />
          <span>{initialExperiment ? 'Save Changes' : 'Create Experiment'}</span>
        </button>
      </div>
    </form>
  );
}

