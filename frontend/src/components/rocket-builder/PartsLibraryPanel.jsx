import { Layers } from 'lucide-react';
import { PART_CATEGORIES, ROCKET_PARTS_LIBRARY } from '../../data/rocketPartsData';
import RocketPartIllustration from './RocketPartIllustration';

export default function PartsLibraryPanel({
  activeCategory,
  onChangeCategory,
  assembly,
  onDragStartPart,
  onQuickPlacePart,
}) {
  const visibleParts =
    activeCategory === 'all'
      ? ROCKET_PARTS_LIBRARY
      : ROCKET_PARTS_LIBRARY.filter((p) => p.category === activeCategory);

  const selectedIds = new Set(
    [
      assembly.noseId,
      assembly.payloadId,
      assembly.bodyId,
      assembly.fuelTankId,
      assembly.engineId,
      assembly.boosterId,
      assembly.finsId,
    ].filter(Boolean)
  );

  // Group parts by groupTitle while preserving order
  const groups = [];
  for (const part of visibleParts) {
    let group = groups.find((g) => g.title === part.groupTitle);
    if (!group) {
      group = { title: part.groupTitle, items: [] };
      groups.push(group);
    }
    group.items.push(part);
  }

  return (
    <aside className="rb-panel rb-library-panel" aria-label="Rocket Parts Library">
      <div className="rb-panel-head">
        <div>
          <h2 className="rb-panel-title">
            <Layers size={18} color="#38bdf8" aria-hidden="true" />
            <span>Parts Library</span>
          </h2>
          <p className="rb-panel-sub">Drag or click parts to build your rocket</p>
        </div>
      </div>

      <div className="rb-cat-tabs" role="tablist" aria-label="Part categories">
        {PART_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`rb-cat-tab ${activeCategory === cat.id ? 'is-active' : ''}`}
            onClick={() => onChangeCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="rb-parts-scroll">
        {groups.map((group) => (
          <div key={group.title} className="rb-part-group">
            <div className="rb-group-title">{group.title}</div>
            <div className="rb-parts-grid">
              {group.items.map((part) => {
                const isEquipped = selectedIds.has(part.id);
                return (
                  <button
                    key={part.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', part.id);
                      e.dataTransfer.effectAllowed = 'copy';
                      onDragStartPart(part);
                    }}
                    onDragEnd={() => onDragStartPart(null)}
                    onClick={() => onQuickPlacePart(part)}
                    className={`rb-part-card ${isEquipped ? 'is-equipped' : ''}`}
                    title={`Drag or click to equip ${part.name} (${part.spec})`}
                  >
                    <RocketPartIllustration part={part} accentColor={assembly.color} size={50} />
                    <span className="rb-part-name">{part.name}</span>
                    <span className="rb-part-spec">{part.spec}</span>
                    <span className="rb-part-mass">{part.massKg.toLocaleString()} kg</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

