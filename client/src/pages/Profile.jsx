import { Save, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../services/api.js';

export default function Profile() {
  const { user, setSession } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const submit = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) return toast('Your name must be at least 2 characters.', 'error');
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/me', { name: name.trim() });
      setSession(data.user, localStorage.getItem('lostlink-token'));
      toast('Your profile has been updated.');
    } catch (error) { toast(error.response?.data?.message || 'Your profile could not be updated.', 'error'); }
    finally { setSaving(false); }
  };
  return <>
    <PageHeader eyebrow="YOUR ACCOUNT" title="Profile" description="Manage the details connected to your LostLink account." />
    <form className="profile-card" onSubmit={submit}><div className="profile-card-heading"><span className="auth-mark"><ShieldCheck size={20} /></span><div><h2>Personal details</h2><p>Your name is shown to people in your community.</p></div></div><label className="form-label">Full name<input value={name} onChange={(event) => setName(event.target.value)} /></label><label className="form-label">Email address<input value={user?.email || ''} disabled /><small>Your sign-in email can’t be changed here.</small></label><div className="form-actions"><button className="button-primary" disabled={saving}><Save size={15} />{saving ? 'Saving…' : 'Save changes'}</button></div></form>
  </>;
}
