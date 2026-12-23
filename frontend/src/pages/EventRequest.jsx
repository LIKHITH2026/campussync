import { useEffect, useState } from 'react';
import api, { getApiError } from '../services/api';

const today = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const initialForm = {
  title: '', eventType: '', description: '', eventDate: today(),
  startTime: '09:00', endTime: '10:00', expectedParticipants: '30',
  department: '', venue: ''
};
const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export default function EventRequest() {
  const [form, setForm] = useState(initialForm);
  const [venues, setVenues] = useState([]);
  const [loadingVenues, setLoadingVenues] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/venues')
      .then(({ data }) => { if (active) setVenues(data.venues || []); })
      .catch((err) => { if (active) setError(`Could not load venues: ${getApiError(err)}`); })
      .finally(() => { if (active) setLoadingVenues(false); });
    return () => { active = false; };
  }, []);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (form.endTime <= form.startTime) return setError('End time must be later than start time.');
    try {
      setSaving(true);
      const payload = { ...form, expectedParticipants: Number(form.expectedParticipants), venue: form.venue || undefined };
      const { data } = await api.post('/events', payload);
      setSuccess(data.message || 'Event published successfully.');
      setForm({ ...initialForm, eventDate: today() });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Coordinator workspace</p><h1 className="mt-1 text-2xl font-extrabold text-slate-900">Create an Event</h1><p className="mt-1 text-sm text-slate-500">Publish an event for students and volunteers to view.</p></div>
      {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{success} Students can now see this event in the College Events page.</div>}
      <form onSubmit={submit} className="space-y-5 rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Event name *<input className={inputClass} name="title" required maxLength={120} value={form.title} onChange={update} placeholder="Annual Technical Fest" /></label>
          <label className="text-sm font-semibold text-slate-700">Event type *<input className={inputClass} name="eventType" required maxLength={60} value={form.eventType} onChange={update} placeholder="Workshop, Fest, Seminar" /></label>
          <label className="text-sm font-semibold text-slate-700">Event date *<input className={inputClass} type="date" name="eventDate" min={today()} required value={form.eventDate} onChange={update} /></label>
          <label className="text-sm font-semibold text-slate-700">Expected participants *<input className={inputClass} type="number" name="expectedParticipants" min="1" max="100000" required value={form.expectedParticipants} onChange={update} /></label>
          <label className="text-sm font-semibold text-slate-700">Start time *<input className={inputClass} type="time" name="startTime" required value={form.startTime} onChange={update} /></label>
          <label className="text-sm font-semibold text-slate-700">End time *<input className={inputClass} type="time" name="endTime" required value={form.endTime} onChange={update} /></label>
          <label className="text-sm font-semibold text-slate-700">Department<input className={inputClass} name="department" maxLength={100} value={form.department} onChange={update} placeholder="Information Science" /></label>
          <label className="text-sm font-semibold text-slate-700">Venue<select className={inputClass} name="venue" value={form.venue} onChange={update}><option value="">Select later / not specified</option>{venues.map((venue) => <option key={venue._id} value={venue._id}>{venue.name} (capacity {venue.capacity})</option>)}</select>{loadingVenues && <span className="text-xs text-slate-400">Loading venues...</span>}</label>
        </div>
        <label className="block text-sm font-semibold text-slate-700">Description *<textarea className={inputClass} name="description" rows={4} required maxLength={2000} value={form.description} onChange={update} placeholder="Describe the event for students..." /></label>
        <div className="flex justify-end border-t pt-4"><button disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Publishing...' : 'Publish Event'}</button></div>
      </form>
    </div>
  );
}
