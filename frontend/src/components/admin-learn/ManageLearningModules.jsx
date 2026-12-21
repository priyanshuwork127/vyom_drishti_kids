import { useState } from 'react';
import { Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import ModuleEditor from './ModuleEditor';
import LessonBuilder from './LessonBuilder';

export default function ManageLearningModules({
  modules,
  onAddModule,
  onUpdateModule,
  onDeleteModule,
  onTogglePublishModule,
  onSaveLesson,
  onDeleteLesson,
  onMoveLesson,
}) {
  const [editingModule, setEditingModule] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [lessonBuilderModuleId, setLessonBuilderModuleId] = useState(null);

  const activeLessonModule = modules.find((m) => m.id === lessonBuilderModuleId);

  if (activeLessonModule) {
    return (
      <LessonBuilder
        moduleItem={activeLessonModule}
        onSaveLesson={onSaveLesson}
        onDeleteLesson={onDeleteLesson}
        onMoveLesson={onMoveLesson}
        onBack={() => setLessonBuilderModuleId(null)}
      />
    );
  }

  if (isCreating || editingModule) {
    return (
      <ModuleEditor
        initialModule={editingModule}
        onCancel={() => {
          setIsCreating(false);
          setEditingModule(null);
        }}
        onSave={async (payload) => {
          let saved;
          if (editingModule) {
            saved = await onUpdateModule(editingModule.id, payload);
          } else {
            saved = await onAddModule(payload);
          }
          if (saved === false) return;
          setIsCreating(false);
          setEditingModule(null);
        }}
      />
    );
  }

  return (
    <div className="admin-panel-card">
      <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
        <h3 className="admin-panel-title" style={{ marginBottom: 0 }}>
          Manage Learning Modules ({modules.length})
        </h3>
        <button
          type="button"
          className="admin-btn-primary"
          onClick={() => setIsCreating(true)}
        >
          <Plus size={15} />
          <span>Create Module</span>
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Lessons</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((mod) => (
              <tr key={mod.id}>
                <td>{mod.title}</td>
                <td>{mod.category}</td>
                <td>{mod.lessons.length}</td>
                <td>
                  <span className="admin-status-pill">{mod.status}</span>
                </td>
                <td>
                  <div className="admin-toolbar-row">
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setLessonBuilderModuleId(mod.id)}
                    >
                      <Layers size={13} />
                      <span>Lessons ({mod.lessons.length})</span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setEditingModule(mod)}
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => onTogglePublishModule(mod.id)}
                    >
                      {mod.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() => {
                        if (window.confirm(`Delete “${mod.title}”?`)) onDeleteModule(mod.id);
                      }}
                      aria-label={`Delete ${mod.title}`}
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

