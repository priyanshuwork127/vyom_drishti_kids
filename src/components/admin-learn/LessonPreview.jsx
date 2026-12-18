import LessonViewer from '../learn/LessonViewer';

export default function LessonPreview({ moduleItem, lesson, onExitPreview }) {
  return (
    <div className="admin-panel-card">
      <div className="admin-header-bar" style={{ marginBottom: '1rem' }}>
        <h3 className="admin-panel-title" style={{ marginBottom: 0 }}>
          Child View Preview: {lesson.title}
        </h3>
        <button type="button" className="admin-btn-primary" onClick={onExitPreview}>
          Back to Lesson Editor
        </button>
      </div>

      <LessonViewer
        moduleItem={moduleItem}
        lesson={lesson}
        isCompleted={false}
        isPreview
        onMarkComplete={() => {}}
        onBackToModule={onExitPreview}
        onSelectLesson={() => {}}
      />
    </div>
  );
}

