import { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin, Users, RefreshCw, XCircle } from 'lucide-react';
import api, { getApiError } from '../services/api';

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [workingId, setWorkingId] = useState('');
  const [message, setMessage] = useState('');

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/events/manage');
      setEvents(data.events || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadEvents(); }, []);

  const cancelEvent = async (id) => {
    if (!window.confirm('Cancel this event? Students will no longer see it in the published events list.')) return;
    try {
      setWorkingId(id);
      setError('');
      setMessage('');
      const { data } = await api.delete(`/events/${id}`);
      setMessage(data.message || 'Event cancelled.');
      await loadEvents();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setWorkingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Coordinator workspace</p><h1 className="mt-1 text-2xl font-extrabold text-slate-900">Manage My Events</h1><p className="mt-1 text-sm text-slate-500">View and cancel events you have created.</p></div><button onClick={loadEvents} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-xs font-bold"><RefreshCw size={14} /> Refresh</button></div>
      {message && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</div>}
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {loading && <div className="rounded-xl border bg-white p-10 text-center text-slate-500">Loading your events...</div>}
      {!loading && !error && events.length === 0 && <div className="rounded-xl border border-dashed bg-white p-12 text-center"><CalendarDays className="mx-auto text-slate-400" size={38} /><h2 className="mt-3 font-bold">You have not created any events</h2><p className="mt-1 text-sm text-slate-500">Create an event to publish it for students.</p></div>}
      {!loading && events.length > 0 && <div className="grid gap-4 md:grid-cols-2">{events.map((event) => <article key={event._id} className="rounded-2xl border bg-white p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-slate-900">{event.title}</h2><p className="mt-1 text-xs text-slate-500">{event.eventType}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${event.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{event.status}</span></div><p className="mt-3 text-sm text-slate-600">{event.description}</p><div className="mt-4 space-y-2 text-sm text-slate-500"><p className="flex gap-2"><CalendarDays size={15} />{new Date(event.eventDate).toLocaleDateString('en-IN')}</p><p className="flex gap-2"><Clock size={15} />{event.startTime} – {event.endTime}</p><p className="flex gap-2"><MapPin size={15} />{event.venue?.name || 'Venue not specified'}</p><p className="flex gap-2"><Users size={15} />{event.expectedParticipants} expected participants</p></div>{event.status === 'published' && <button disabled={workingId === event._id} onClick={() => cancelEvent(event._id)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"><XCircle size={14} /> Cancel event</button>}</article>)}</div>}
    </div>
  );
}
