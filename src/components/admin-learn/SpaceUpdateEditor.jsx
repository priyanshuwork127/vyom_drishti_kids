import { useState } from 'react';
import { Eye, Save, Upload } from 'lucide-react';
import { SPACE_UPDATE_CATEGORIES } from '../../data/learnDemoData';
import SpaceUpdateDetailPage from '../learn/SpaceUpdateDetailPage';

const CATEGORY_OPTIONS = SPACE_UPDATE_CATEGORIES.filter((c) => c !== 'All');

export default function SpaceUpdateEditor({ initialItem, onSave, onCancel }) {
  const [title, setTitle] = useState(initialItem?.title || '');
  const [shortDescription, setShortDescription] = useState(
    initialItem?.shortDescription || ''
  );
  const [heading, setHeading] = useState(
    initialItem?.blocks?.[0]?.heading || 'Discovery Highlights'
  );
  const [articleText, setArticleText] = useState(
    initialItem?.blocks?.map((b) => (b.paragraphs || []).join('\n\n')).join('\n\n') ||
      ''
  );
  const [factsText, setFactsText] = useState(
    (initialItem?.importantFacts || []).join('\n')
  );
  const [category, setCategory] = useState(
    initialItem?.category || CATEGORY_OPTIONS[0]
  );
  const [author, setAuthor] = useState(initialItem?.author || 'Vyom Drishti Admin');
  const [publicationDate, setPublicationDate] = useState(
    initialItem?.publicationDate || new Date().toISOString().slice(0, 10)
  );
  const [tagsText, setTagsText] = useState((initialItem?.tags || []).join(', '));
  const [coverImage, setCoverImage] = useState(initialItem?.coverImage || '');
  const [isPreview, setIsPreview] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const buildPayload = (status) => {
    const paragraphs = articleText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return {
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      category,
      author: author.trim() || 'Admin',
      publicationDate,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      coverImage,
      coverTheme: initialItem?.coverTheme || 'cyan',
      status,
      blocks: [
        {
          heading: heading.trim(),
          paragraphs: paragraphs.length > 0 ? paragraphs : [shortDescription.trim()],
        },
      ],
      importantFacts: factsText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      relatedIds: initialItem?.relatedIds || [],
    };
  };

  const handleSubmitStatus = (status) => {
    if (!title.trim() || !shortDescription.trim() || !articleText.trim()) {
      setError('Title, short description, and full article content are required.');
      return;
    }
    setError('');
    onSave(buildPayload(status));
  };

  if (isPreview) {
    const previewArticle = {
      id: initialItem?.id || 'preview-update',
      ...buildPayload('published'),
    };
    return (
      <div className="admin-panel-card">
        <div className="admin-toolbar-row" style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => setIsPreview(false)}
          >
            Exit Preview
          </button>
        </div>
        <SpaceUpdateDetailPage
          article={previewArticle}
          allPublishedUpdates={[]}
          isSaved={false}
          onBack={() => setIsPreview(false)}
          onSelectArticle={() => {}}
        />
      </div>
    );
  }

  return (
    <div className="admin-panel-card">
      <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
        <h3 className="admin-panel-title" style={{ marginBottom: 0 }}>
          {initialItem ? 'Edit Space Update' : 'Add New Space Update'}
        </h3>
        <div className="admin-toolbar-row">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => setIsPreview(true)}
          >
            <Eye size={14} />
            <span>Preview Article</span>
          </button>
          <button type="button" className="admin-btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>

      {error && <div className="auth-error" style={{ marginBottom: '0.85rem' }}>{error}</div>}

      <div className="admin-form-grid">
        <input
          className="admin-input"
          placeholder="Article Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="admin-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          className="admin-input"
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <input
          type="date"
          className="admin-input"
          value={publicationDate}
          onChange={(e) => setPublicationDate(e.target.value)}
        />
        <input
          className="admin-input"
          placeholder="Tags (comma-separated)"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
        />
        <label className="admin-btn-ghost" style={{ cursor: 'pointer', justifyContent: 'center' }}>
          <Upload size={14} />
          <span>{coverImage ? 'Change Cover Image' : 'Upload Cover Image'}</span>
          <input type="file" accept="image/*" hidden onChange={handleImageChange} />
        </label>
      </div>

      {coverImage && (
        <div style={{ marginTop: '0.75rem' }}>
          <img
            src={coverImage}
            alt="Cover preview"
            style={{ maxHeight: 140, borderRadius: 8, border: '1px solid #334155' }}
          />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}>
        <input
          className="admin-input"
          placeholder="Short description for card *"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
        />
        <input
          className="admin-input"
          placeholder="Section Heading"
          value={heading}
          onChange={(e) => setHeading(e.target.value)}
        />
        <textarea
          className="admin-textarea"
          style={{ minHeight: 120 }}
          placeholder="Full article content (separate paragraphs with blank lines) *"
          value={articleText}
          onChange={(e) => setArticleText(e.target.value)}
        />
        <textarea
          className="admin-textarea"
          placeholder="Important facts (one per line)"
          value={factsText}
          onChange={(e) => setFactsText(e.target.value)}
        />
      </div>

      <div className="admin-toolbar-row" style={{ marginTop: '1rem' }}>
        <button
          type="button"
          className="admin-btn-ghost"
          onClick={() => handleSubmitStatus('draft')}
        >
          <Save size={14} />
          <span>Save as Draft</span>
        </button>
        <button
          type="button"
          className="admin-btn-primary"
          onClick={() => handleSubmitStatus('published')}
        >
          <Save size={14} />
          <span>Publish Update</span>
        </button>
      </div>
    </div>
  );
}

