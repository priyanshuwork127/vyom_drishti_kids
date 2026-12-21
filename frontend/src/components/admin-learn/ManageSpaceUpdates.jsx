import { useState } from 'react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import SpaceUpdateEditor from './SpaceUpdateEditor';
import SpaceUpdateDetailPage from '../learn/SpaceUpdateDetailPage';

export default function ManageSpaceUpdates({
  spaceUpdates,
  onAddUpdate,
  onUpdateItem,
  onDeleteUpdate,
  onTogglePublish,
}) {
  const [editingItem, setEditingItem] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  if (previewItem) {
    return (
      <div className="admin-panel-card">
        <div className="admin-toolbar-row" style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => setPreviewItem(null)}
          >
            Back to Space Updates List
          </button>
        </div>
        <SpaceUpdateDetailPage
          article={previewItem}
          allPublishedUpdates={[]}
          isSaved={false}
          onBack={() => setPreviewItem(null)}
          onSelectArticle={() => {}}
        />
      </div>
    );
  }

  if (isCreating || editingItem) {
    return (
      <SpaceUpdateEditor
        initialItem={editingItem}
        onCancel={() => {
          setIsCreating(false);
          setEditingItem(null);
        }}
        onSave={async (payload) => {
          let saved;
          if (editingItem) {
            saved = await onUpdateItem(editingItem.id, payload);
          } else {
            saved = await onAddUpdate(payload);
          }
          if (saved === false) return;
          setIsCreating(false);
          setEditingItem(null);
        }}
      />
    );
  }

  return (
    <div className="admin-panel-card">
      <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
        <h3 className="admin-panel-title" style={{ marginBottom: 0 }}>
          Space Updates ({spaceUpdates.length})
        </h3>
        <button
          type="button"
          className="admin-btn-primary"
          onClick={() => setIsCreating(true)}
        >
          <Plus size={15} />
          <span>Add Space Update</span>
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {spaceUpdates.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.category}</td>
                <td>{item.publicationDate}</td>
                <td>
                  <span className="admin-status-pill">{item.status}</span>
                </td>
                <td>
                  <div className="admin-toolbar-row">
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setPreviewItem(item)}
                    >
                      <Eye size={13} />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setEditingItem(item)}
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => onTogglePublish(item.id)}
                    >
                      {item.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() => {
                        if (window.confirm(`Delete “${item.title}”?`)) onDeleteUpdate(item.id);
                      }}
                      aria-label={`Delete ${item.title}`}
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

