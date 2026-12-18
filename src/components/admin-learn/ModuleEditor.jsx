import { useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { LEARNING_CATEGORIES } from '../../data/learnDemoData';

export default function ModuleEditor({ initialModule, onSave, onCancel }) {
  const [title, setTitle] = useState(initialModule?.title || '');
  const [category, setCategory] = useState(
    initialModule?.category || LEARNING_CATEGORIES[0].id
  );
  const [description, setDescription] = useState(initialModule?.description || '');
  const [difficultyLevel, setDifficultyLevel] = useState(
    initialModule?.difficultyLevel || 'Beginner (6-8)'
  );
  const [estimatedDuration, setEstimatedDuration] = useState(
    initialModule?.estimatedDuration || '15 mins'
  );
  const [objectivesText, setObjectivesText] = useState(
    (initialModule?.learningObjectives || []).join('\n')
  );
  const [coverImage, setCoverImage] = useState(initialModule?.coverImage || '');
  const [error, setError] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCoverImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveStatus = (status) => {
    if (!title.trim() || !description.trim()) {
      setError('Module title and description are required.');
      return;
    }
    setError('');
    onSave({
      title: title.trim(),
      category,
      description: description.trim(),
      difficultyLevel,
      estimatedDuration: estimatedDuration.trim() || '15 mins',
      coverImage,
      coverTheme: initialModule?.coverTheme || 'amber',
      learningObjectives: objectivesText
        .split('\n')
        .map((o) => o.trim())
        .filter(Boolean),
      status,
    });
  };

  return (
    <div className="admin-panel-card">
      <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
        <h3 className="admin-panel-title" style={{ marginBottom: 0 }}>
          {initialModule ? `Edit Module: ${initialModule.title}` : 'Create Learning Module'}
        </h3>
        <button type="button" className="admin-btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>

      {error && <div className="auth-error" style={{ marginBottom: '0.85rem' }}>{error}</div>}

      <div className="admin-form-grid">
        <input
          className="admin-input"
          placeholder="Module Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="admin-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {LEARNING_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          className="admin-select"
          value={difficultyLevel}
          onChange={(e) => setDifficultyLevel(e.target.value)}
        >
          <option value="Beginner (6-8)">Beginner (6-8)</option>
          <option value="Explorer (9-11)">Explorer (9-11)</option>
          <option value="Cadet (12+)">Cadet (12+)</option>
        </select>
        <input
          className="admin-input"
          placeholder="Estimated Duration (e.g. 20 mins)"
          value={estimatedDuration}
          onChange={(e) => setEstimatedDuration(e.target.value)}
        />
        <label className="admin-btn-ghost" style={{ cursor: 'pointer', justifyContent: 'center' }}>
          <Upload size={14} />
          <span>{coverImage ? 'Change Cover Image' : 'Upload Cover Image'}</span>
          <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
        </label>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}>
        <textarea
          className="admin-textarea"
          placeholder="Module description *"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <textarea
          className="admin-textarea"
          placeholder="Learning objectives (one per line)"
          value={objectivesText}
          onChange={(e) => setObjectivesText(e.target.value)}
        />
      </div>

      <div className="admin-toolbar-row" style={{ marginTop: '1rem' }}>
        <button
          type="button"
          className="admin-btn-ghost"
          onClick={() => handleSaveStatus('draft')}
        >
          <Save size={14} />
          <span>Save as Draft</span>
        </button>
        <button
          type="button"
          className="admin-btn-primary"
          onClick={() => handleSaveStatus('published')}
        >
          <Save size={14} />
          <span>Publish Module</span>
        </button>
      </div>
    </div>
  );
}

