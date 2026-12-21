import { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Pencil, Plus, Save, Trash2, Upload } from 'lucide-react';
import LessonPreview from './LessonPreview';

export default function LessonBuilder({
  moduleItem,
  onSaveLesson,
  onDeleteLesson,
  onMoveLesson,
  onBack,
}) {
  const [editingLesson, setEditingLesson] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [previewLesson, setPreviewLesson] = useState(null);

  const [title, setTitle] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [sectionHeading, setSectionHeading] = useState('Key Explanation');
  const [bodyText, setBodyText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [factsText, setFactsText] = useState('');
  const [termsText, setTermsText] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(6);
  const [error, setError] = useState('');

  const openEditorFor = (lesson = null) => {
    setEditingLesson(lesson);
    setIsAdding(!lesson);
    setTitle(lesson?.title || '');
    setIntroduction(lesson?.introduction || '');
    setSectionHeading(lesson?.sections?.[0]?.heading || 'Key Explanation');
    setBodyText(
      lesson?.sections?.map((s) => (s.paragraphs || []).join('\n\n')).join('\n\n') || ''
    );
    setImageUrl(lesson?.imageUrl || '');
    setVideoUrl(lesson?.videoUrl || '');
    setFactsText((lesson?.importantFacts || []).join('\n'));
    setTermsText(
      (lesson?.scientificTerms || [])
        .map((t) => `${t.term}: ${t.meaning}`)
        .join('\n')
    );
    setObjectivesText((lesson?.learningObjectives || []).join('\n'));
    setDurationMinutes(lesson?.durationMinutes || 6);
    setError('');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const buildLessonPayload = (status) => {
    const paragraphs = bodyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const scientificTerms = termsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [term, ...rest] = line.split(':');
        return {
          term: term.trim(),
          meaning: rest.join(':').trim() || 'Key scientific concept',
        };
      });

    return {
      ...(editingLesson ? { id: editingLesson.id, order: editingLesson.order } : {}),
      title: title.trim(),
      introduction: introduction.trim(),
      sections: [
        {
          heading: sectionHeading.trim(),
          paragraphs: paragraphs.length > 0 ? paragraphs : [introduction.trim()],
        },
      ],
      imageUrl,
      videoUrl: videoUrl.trim(),
      importantFacts: factsText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      scientificTerms,
      learningObjectives: objectivesText
        .split('\n')
        .map((o) => o.trim())
        .filter(Boolean),
      durationMinutes: Number(durationMinutes) || 5,
      status,
    };
  };

  const handleSave = async (status) => {
    if (!title.trim() || !introduction.trim() || !bodyText.trim()) {
      setError('Lesson title, introduction, and text content are required.');
      return;
    }
    setError('');
    const saved = await onSaveLesson(moduleItem.id, buildLessonPayload(status));
    if (saved === false) return;
    setEditingLesson(null);
    setIsAdding(false);
  };

  if (previewLesson) {
    return (
      <LessonPreview
        moduleItem={moduleItem}
        lesson={previewLesson}
        onExitPreview={() => setPreviewLesson(null)}
      />
    );
  }

  if (isAdding || editingLesson) {
    return (
      <div className="admin-panel-card">
        <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
          <h3 className="admin-panel-title" style={{ marginBottom: 0 }}>
            {editingLesson ? `Edit Lesson: ${editingLesson.title}` : 'Add New Lesson'}
          </h3>
          <div className="admin-toolbar-row">
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() =>
                setPreviewLesson({
                  id: editingLesson?.id || 'preview-lesson',
                  ...buildLessonPayload('published'),
                })
              }
            >
              <Eye size={14} />
              <span>Preview Lesson</span>
            </button>
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => {
                setEditingLesson(null);
                setIsAdding(false);
              }}
            >
              Cancel
            </button>
          </div>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: '0.85rem' }}>{error}</div>}

        <div className="admin-form-grid">
          <input
            className="admin-input"
            placeholder="Lesson Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="number"
            min="1"
            max="60"
            className="admin-input"
            placeholder="Duration (minutes)"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
          />
          <input
            className="admin-input"
            placeholder="Video Link (optional URL)"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
          />
          <label className="admin-btn-ghost" style={{ cursor: 'pointer', justifyContent: 'center' }}>
            <Upload size={14} />
            <span>{imageUrl ? 'Change Lesson Image' : 'Upload Lesson Image'}</span>
            <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}>
          <input
            className="admin-input"
            placeholder="Introduction *"
            value={introduction}
            onChange={(e) => setIntroduction(e.target.value)}
          />
          <input
            className="admin-input"
            placeholder="Section Heading"
            value={sectionHeading}
            onChange={(e) => setSectionHeading(e.target.value)}
          />
          <textarea
            className="admin-textarea"
            style={{ minHeight: 110 }}
            placeholder="Lesson text content (separate paragraphs with blank lines) *"
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
          />
          <textarea
            className="admin-textarea"
            placeholder="Important facts (one per line)"
            value={factsText}
            onChange={(e) => setFactsText(e.target.value)}
          />
          <textarea
            className="admin-textarea"
            placeholder="Scientific terms (Term: Meaning, one per line)"
            value={termsText}
            onChange={(e) => setTermsText(e.target.value)}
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
            onClick={() => handleSave('draft')}
          >
            <Save size={14} />
            <span>Save as Draft</span>
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => handleSave('published')}
          >
            <Save size={14} />
            <span>Publish Lesson</span>
          </button>
        </div>
      </div>
    );
  }

  const lessons = [...(moduleItem.lessons || [])].sort((a, b) => a.order - b.order);

  return (
    <div className="admin-panel-card">
      <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
        <div>
          <h3 className="admin-panel-title" style={{ marginBottom: '0.2rem' }}>
            Lesson Builder: {moduleItem.title}
          </h3>
          <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            {moduleItem.category} • {lessons.length} lessons
          </span>
        </div>
        <div className="admin-toolbar-row">
          <button type="button" className="admin-btn-ghost" onClick={onBack}>
            Back to Modules
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => openEditorFor(null)}
          >
            <Plus size={15} />
            <span>Add Lesson</span>
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Lesson Title</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lessons.map((lesson, idx) => (
              <tr key={lesson.id}>
                <td>{lesson.order}</td>
                <td>{lesson.title}</td>
                <td>{lesson.durationMinutes} min</td>
                <td>
                  <span className="admin-status-pill">{lesson.status}</span>
                </td>
                <td>
                  <div className="admin-toolbar-row">
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={idx === 0}
                      onClick={() => onMoveLesson(moduleItem.id, lesson.id, 'up')}
                      aria-label="Move lesson up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={idx === lessons.length - 1}
                      onClick={() => onMoveLesson(moduleItem.id, lesson.id, 'down')}
                      aria-label="Move lesson down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setPreviewLesson(lesson)}
                    >
                      <Eye size={13} />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => openEditorFor(lesson)}
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() => {
                        if (window.confirm(`Delete lesson “${lesson.title}”?`)) onDeleteLesson(moduleItem.id, lesson.id);
                      }}
                      aria-label={`Delete ${lesson.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

