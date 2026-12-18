import { useState, useRef } from 'react';
import { itemsAPI } from '../services/api';
import { useToast } from '../components/ToastContext';
import { CAMPUS_LOCATIONS } from '../utils/locations';

// Same values as the enum in Backend/src/models/item.model.js
const CATEGORIES = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'documents', label: 'Documents' },
  { value: 'bags', label: 'Bags' },
  { value: 'keys', label: 'Keys' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'other', label: 'Other' },
];

export default function ReportForm({ type }) {
  const isLost = type === 'lost';
  const toast = useToast();

  const [form, setForm] = useState({
    itemName: '',
    category: '',
    location: '',
    description: '',
    date: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [matches, setMatches] = useState([]);
  const fileInputRef = useRef();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('itemName', form.itemName);
      formData.append('category', form.category);
      formData.append('location', form.location);
      formData.append('description', form.description);
      formData.append('date', form.date);
      if (imageFile) formData.append('image', imageFile);

      const apiCall = isLost ? itemsAPI.reportLost : itemsAPI.reportFound;
      const res = await apiCall(formData);

      setMessage({ text: res.data.message, type: 'success' });
      toast.success(isLost ? 'Lost item reported!' : 'Found item reported!', res.data.message);

      // Show potential matches
      if (res.data.matches?.length > 0) {
        setMatches(res.data.matches);
        toast.warning(
          `${res.data.matches.length} potential match${res.data.matches.length > 1 ? 'es' : ''} found!`,
          'Check the Matches section.'
        );
      } else {
        setMatches([]);
      }

      // Reset form
      setForm({ itemName: '', category: '', location: '', description: '', date: '' });
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
      setMessage({ text: msg, type: 'error' });
      toast.error('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <form onSubmit={handleSubmit}>
        <div className="fields-row">
          <div className="field-group">
            <label>Item Name *</label>
            <input
              type="text"
              name="itemName"
              placeholder="e.g. Blue Water Bottle"
              value={form.itemName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="field-group">
            <label>{isLost ? 'Location Lost *' : 'Location Found *'}</label>
            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              required
            >
              <option value="">Select a location</option>
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-group">
          <label>Description *</label>
          <textarea
            name="description"
            placeholder="Describe the item in detail — color, brand, distinguishing features…"
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="fields-row">
          <div className="field-group">
            <label>Category *</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label>{isLost ? 'Date Lost *' : 'Date Found *'}</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </div>

        <div className="field-group">
          <label>Upload Image</label>
          <div className="image-upload-area">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              ref={fileInputRef}
            />
            {imagePreview ? (
              <img className="image-preview" src={imagePreview} alt="Preview" />
            ) : (
              <div className="upload-placeholder">
                <span>📷</span>
                <span>Click or drag image here</span>
              </div>
            )}
          </div>
        </div>

        {message.text && (
          <div className={`form-message ${message.type}`}>{message.text}</div>
        )}

        <button
          type="submit"
          className={`btn-primary ${isLost ? 'btn-lost' : 'btn-found'}`}
          disabled={loading}
        >
          {loading
            ? 'Submitting…'
            : isLost ? 'Report Lost Item' : 'Report Found Item'
          }
        </button>
      </form>

      {/* Matches found after submit */}
      {matches.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12, color: 'var(--accent-match)' }}>
            ⟡ Potential Matches Found
          </h3>
          {matches.map((m) => (
            <div key={m._id} className="match-group" style={{ marginBottom: 12 }}>
              <div className="match-mini-card">
                <h4>
                  {m.itemName}
                  {m.matchScore !== undefined && ` — ${m.matchScore}% match`}
                </h4>
                <p>{m.description}</p>
                <p className="match-contact">
                  Reported by: <span>{m.reportedBy?.name}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}