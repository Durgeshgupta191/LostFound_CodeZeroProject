import { ArrowLeft, ImagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api.js';
import PageHeader from '../components/PageHeader.jsx';
import { useToast } from '../context/ToastContext.jsx';

const blank = { itemName: '', reportType: 'lost', category: '', description: '', color: '', location: '', date: new Date().toISOString().slice(0, 10), imageUrl: '' };
const categories = ['Electronics', 'Accessories', 'Bags', 'Documents', 'Clothing', 'Keys', 'Other'];

export default function ReportForm() {
  const { id } = useParams();
  const edit = Boolean(id);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (!id) return;
    api.get(`/reports/${id}`).then(({ data }) => {
      const report = data.report;
      setForm({ itemName: report.itemName, reportType: report.reportType, category: report.category, description: report.description, color: report.color, location: report.location, date: new Date(report.date).toISOString().slice(0, 10), imageUrl: report.imageUrl || '' });
    }).catch(() => toast('This report could not be loaded.', 'error'));
  }, [id, toast]);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.itemName.trim().length < 2) nextErrors.itemName = 'Add the item name.';
    if (!form.category) nextErrors.category = 'Choose a category.';
    if (form.description.trim().length < 10) nextErrors.description = 'Add at least 10 characters of detail.';
    if (!form.color.trim()) nextErrors.color = 'Add the item color.';
    if (!form.location.trim()) nextErrors.location = 'Add a location.';
    if (!form.date) nextErrors.date = 'Choose a date.';
    if (form.imageUrl && !/^https?:\/\/.+/i.test(form.imageUrl)) nextErrors.imageUrl = 'Use a valid image URL.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const { data } = edit ? await api.put(`/reports/${id}`, form) : await api.post('/reports', form);
      toast(edit ? 'Your report has been updated.' : 'Your report is now live.');
      navigate(`/items/${data.report._id}`);
    } catch (error) {
      toast(error.response?.data?.message || 'Your report could not be saved.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Link className="back-link" to={edit ? `/items/${id}` : '/dashboard'}><ArrowLeft size={15} /> Back</Link>
      <PageHeader eyebrow={edit ? 'UPDATE YOUR REPORT' : 'HELP YOUR COMMUNITY'} title={edit ? 'Edit your report' : 'Report an item'} description="A few details can help the right item find its way home." />
      <form className="report-form" onSubmit={submit} noValidate>
        <div className="form-section"><h2>About the item</h2><p>Share enough detail to help someone recognize it.</p>
          <div className="form-grid">
            <label className="form-label full-span">Item name<input name="itemName" value={form.itemName} onChange={change} placeholder="e.g. Wireless earbuds" aria-invalid={Boolean(errors.itemName)} />{errors.itemName && <small className="field-error">{errors.itemName}</small>}</label>
            <label className="form-label">I’m reporting<select name="reportType" value={form.reportType} onChange={change}><option value="lost">I lost an item</option><option value="found">I found an item</option></select></label>
            <label className="form-label">Category<select name="category" value={form.category} onChange={change} aria-invalid={Boolean(errors.category)}><option value="">Choose category</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>{errors.category && <small className="field-error">{errors.category}</small>}</label>
            <label className="form-label full-span">Description<textarea name="description" rows="4" value={form.description} onChange={change} placeholder="Distinctive marks, brand, model, or anything else that could help identify it…" aria-invalid={Boolean(errors.description)} />{errors.description && <small className="field-error">{errors.description}</small>}</label>
            <label className="form-label">Color<input name="color" value={form.color} onChange={change} placeholder="e.g. Charcoal grey" aria-invalid={Boolean(errors.color)} />{errors.color && <small className="field-error">{errors.color}</small>}</label>
            <label className="form-label">Date {form.reportType === 'lost' ? 'lost' : 'found'}<input type="date" name="date" value={form.date} onChange={change} max={new Date().toISOString().slice(0, 10)} aria-invalid={Boolean(errors.date)} />{errors.date && <small className="field-error">{errors.date}</small>}</label>
            <label className="form-label full-span">Location<input name="location" value={form.location} onChange={change} placeholder="e.g. Student Union, near the east entrance" aria-invalid={Boolean(errors.location)} />{errors.location && <small className="field-error">{errors.location}</small>}</label>
            <label className="form-label full-span">Image URL <span className="optional">Optional</span><span className="url-input"><ImagePlus size={16} /><input name="imageUrl" value={form.imageUrl} onChange={change} placeholder="https://…" /></span>{errors.imageUrl && <small className="field-error">{errors.imageUrl}</small>}</label>
          </div>
        </div>
        <div className="form-actions"><Link className="button-secondary" to={edit ? `/items/${id}` : '/dashboard'}>Cancel</Link><button className="button-primary" disabled={saving}>{saving ? 'Saving…' : edit ? 'Save changes' : 'Publish report'}</button></div>
      </form>
    </>
  );
}
