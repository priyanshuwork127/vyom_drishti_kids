import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PLANETS_DATA } from '../../data/planetsData';
import { SATELLITES_DATA } from '../../data/satellitesData';
import {
  ROCKET_BODY_TYPES,
  ROCKET_COLORS,
  ROCKET_ENGINE_TYPES,
  ROCKET_FUEL_TYPES,
  ROCKET_PRESETS,
} from '../../data/rocketsData';
import { apiRequest } from '../../services/apiClient';

const CATALOG_TYPES = [
  { id: 'planet', label: 'Planets' },
  { id: 'satellite', label: 'Satellites' },
  { id: 'rocket-body', label: 'Rocket Bodies' },
  { id: 'rocket-engine', label: 'Rocket Engines' },
  { id: 'rocket-fuel', label: 'Rocket Fuels' },
  { id: 'rocket-preset', label: 'Rocket Presets' },
  { id: 'rocket-color', label: 'Rocket Colors' },
];

const EMPTY_FORM = {
  slug: '',
  name: '',
  description: '',
  configurationText: '{\n  \n}',
  isActive: true,
};

const DEFAULT_CATALOGS = {
  planet: PLANETS_DATA,
  satellite: SATELLITES_DATA,
  'rocket-body': ROCKET_BODY_TYPES,
  'rocket-engine': ROCKET_ENGINE_TYPES,
  'rocket-fuel': ROCKET_FUEL_TYPES,
  'rocket-preset': ROCKET_PRESETS,
  'rocket-color': ROCKET_COLORS,
};

function toCatalogDefault(item) {
  const name = item.name || item.label;
  const slugSource = item.id || name;
  const slug = String(slugSource).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    slug,
    name,
    description: item.description || item.tagline || '',
    configuration: item,
    isActive: true,
  };
}

export default function AdminSpaceCatalog({ initialKind = CATALOG_TYPES[0].id }) {
  const [kind, setKind] = useState(initialKind);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/api/admin/catalog/${kind}`);
      setItems(data.items || []);
    } catch (requestError) {
      setItems([]);
      setError(requestError.message || 'Could not load catalog records.');
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    let configuration;
    try {
      configuration = JSON.parse(form.configurationText);
    } catch {
      setError('Configuration must be valid JSON.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        slug: form.slug,
        name: form.name,
        description: form.description,
        configuration,
        isActive: form.isActive,
      };
      await apiRequest(
        editingId ? `/api/admin/catalog/${kind}/${editingId}` : `/api/admin/catalog/${kind}`,
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      );
      setSuccess(editingId ? 'Catalog record updated.' : 'Catalog record created.');
      resetForm();
      await loadItems();
    } catch (requestError) {
      setError(requestError.message || 'Could not save catalog record.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      slug: item.slug,
      name: item.name,
      description: item.description || '',
      configurationText: JSON.stringify(item.configuration || {}, null, 2),
      isActive: item.isActive,
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete catalog record “${item.name}”?`)) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/api/admin/catalog/${kind}/${item._id}`, { method: 'DELETE' });
      setSuccess('Catalog record deleted.');
      if (editingId === item._id) resetForm();
      await loadItems();
    } catch (requestError) {
      setError(requestError.message || 'Could not delete catalog record.');
    }
  };

  const handleImportDefaults = async () => {
    const records = (DEFAULT_CATALOGS[kind] || []).map(toCatalogDefault);
    if (!window.confirm(`Import missing built-in ${currentLabel.toLowerCase()}? Existing MongoDB records will not be overwritten.`)) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const result = await apiRequest(`/api/admin/catalog/defaults/${kind}`, {
        method: 'POST',
        body: JSON.stringify({ items: records }),
      });
      setSuccess(`Imported ${result.imported || 0} missing ${currentLabel.toLowerCase()} record(s). Existing records were kept.`);
      await loadItems();
    } catch (requestError) {
      setError(requestError.message || 'Could not import catalog defaults.');
    } finally {
      setSaving(false);
    }
  };

  const currentLabel = CATALOG_TYPES.find((type) => type.id === kind)?.label || 'Catalog';

  return (
    <div className="admin-space-catalog">
      <div className="admin-panel-card">
        <h2 className="admin-panel-title">MongoDB Space Catalogs</h2>
        <p className="admin-kpi-label">
          Manage saved planet, satellite, and rocket configuration records. Simulation slider changes remain temporary.
        </p>
        <label className="admin-field">
          <span>Catalog type</span>
          <select className="admin-select" value={kind} onChange={(event) => {
            setKind(event.target.value);
            resetForm();
            setSuccess('');
          }}>
            {CATALOG_TYPES.map((type) => (
              <option key={type.id} value={type.id}>{type.label}</option>
            ))}
          </select>
        </label>
        <button type="button" className="admin-btn-ghost" onClick={handleImportDefaults} disabled={loading || saving}>
          {saving ? 'Importing…' : 'Import Missing Built-in Defaults'}
        </button>
      </div>

      {error && <div className="auth-error" role="alert">{error}</div>}
      {success && <div className="admin-success-message" role="status">{success}</div>}

      <form className="admin-panel-card" onSubmit={handleSubmit}>
        <h3 className="admin-panel-title">{editingId ? `Edit ${currentLabel} Record` : `Add ${currentLabel} Record`}</h3>
        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Key (lowercase, hyphenated)</span>
            <input
              className="admin-input"
              value={form.slug}
              maxLength={80}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              required
              onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
            />
          </label>
          <label className="admin-field">
            <span>Name</span>
            <input
              className="admin-input"
              value={form.name}
              maxLength={120}
              required
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </label>
        </div>
        <label className="admin-field" style={{ marginTop: '0.8rem' }}>
          <span>Description</span>
          <textarea
            className="admin-textarea"
            value={form.description}
            maxLength={3000}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
        </label>
        <label className="admin-field" style={{ marginTop: '0.8rem' }}>
          <span>Configuration JSON</span>
          <textarea
            className="admin-textarea"
            value={form.configurationText}
            rows={8}
            spellCheck="false"
            required
            onChange={(event) => setForm((current) => ({ ...current, configurationText: event.target.value }))}
          />
        </label>
        <label style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.8rem' }}>
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
          />
          <span>Active</span>
        </label>
        <div className="admin-toolbar-row" style={{ marginTop: '0.9rem' }}>
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            <Plus size={14} />
            <span>{saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Record'}</span>
          </button>
          {editingId && (
            <button type="button" className="admin-btn-ghost" onClick={resetForm} disabled={saving}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="admin-panel-card">
        <h3 className="admin-panel-title">{currentLabel} ({items.length})</h3>
        {loading ? (
          <p role="status">Loading catalog records…</p>
        ) : items.length === 0 ? (
          <p>No {currentLabel.toLowerCase()} are saved in MongoDB yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Key</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.slug}</td>
                    <td>{item.isActive ? 'Active' : 'Inactive'}</td>
                    <td>
                      <div className="admin-toolbar-row">
                        <button type="button" className="admin-btn-ghost" onClick={() => handleEdit(item)}>
                          <Pencil size={13} /><span>Edit</span>
                        </button>
                        <button type="button" className="admin-btn-danger" onClick={() => handleDelete(item)} aria-label={`Delete ${item.name}`}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
