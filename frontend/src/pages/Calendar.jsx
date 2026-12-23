import { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin, Users, RefreshCw } from 'lucide-react';
import api, { getApiError } from '../services/api';

export default function Calendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/events');
      setEvents(data.events || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadEvents(); }, []);

  const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Campus schedule</p><h1 className="mt-1 text-2xl font-extrabold text-slate-900">College Events</h1><p className="mt-1 text-sm text-slate-500">Published events and their dates, times and venues.</p></div>
        <button onClick={loadEvents} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-xs font-bold text-slate-600"><RefreshCw size={14} /> Refresh</button>
      </div>
      {loading && <div className="rounded-xl border bg-white p-10 text-center text-sm text-slate-500">Loading events...</div>}
      {!loading && error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {!loading && !error && events.length === 0 && <div className="rounded-xl border border-dashed bg-white p-12 text-center"><CalendarDays size={38} className="mx-auto text-slate-400" /><h2 className="mt-3 font-bold text-slate-800">No published events</h2><p className="mt-1 text-sm text-slate-500">New college events will appear here when a coordinator publishes them.</p></div>}
      {!loading && !error && events.length > 0 && <div className="grid gap-4 md:grid-cols-2">{events.map((event) => <article key={event._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900">{event.title}</h2><p className="mt-1 text-xs font-semibold text-indigo-600">{event.eventType}</p></div><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">Published</span></div><p className="mt-3 text-sm leading-6 text-slate-600">{event.description}</p><div className="mt-4 space-y-2 border-t pt-4 text-sm text-slate-500"><p className="flex items-center gap-2"><CalendarDays size={15} />{formatDate(event.eventDate)}</p><p className="flex items-center gap-2"><Clock size={15} />{event.startTime} – {event.endTime}</p><p className="flex items-center gap-2"><MapPin size={15} />{event.venue?.name || 'Venue to be announced'}{event.venue?.location ? ` · ${event.venue.location}` : ''}</p><p className="flex items-center gap-2"><Users size={15} />{event.expectedParticipants} expected participants</p></div><p className="mt-3 text-xs text-slate-400">Organized by {event.createdBy?.name || 'CampusSync coordinator'}</p></article>)}</div>}
    </div>
  );
}
