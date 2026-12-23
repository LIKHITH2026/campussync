import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, ListTodo, RefreshCw, UserRound } from 'lucide-react';
import api, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TaskBoard() {
  const { user } = useAuth();
  const isCoordinator = user?.role === 'coordinator';
  const isVolunteer = user?.role === 'volunteer';
  const [tasks, setTasks] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', dueDate: '', priority: 'medium', event: '' });

  const loadBoard = async () => {
    try {
      setLoading(true);
      setError('');
      const jobs = [api.get('/tasks')];
      if (isCoordinator) jobs.push(api.get('/tasks/volunteers'), api.get('/events/manage'));
      const results = await Promise.all(jobs);
      setTasks(results[0].data.tasks || []);
      setVolunteers(isCoordinator ? results[1].data.users || [] : []);
      setEvents(isCoordinator ? results[2].data.events || [] : []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadBoard(); /* role determines which endpoints are used */ }, [user?.role]);

  const createTask = async (e) => {
    e.preventDefault();
    try {
      setSaving(true); setError(''); setMessage('');
      const payload = { ...form, dueDate: form.dueDate || undefined, event: form.event || undefined };
      const { data } = await api.post('/tasks', payload);
      setMessage(data.message || 'Task assigned successfully.');
      setForm({ title: '', description: '', assignedTo: '', dueDate: '', priority: 'medium', event: '' });
      await loadBoard();
    } catch (err) { setError(getApiError(err)); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id); setError(''); setMessage('');
      const { data } = await api.patch(`/tasks/${id}/status`, { status });
      setMessage(data.message || 'Task updated.');
      await loadBoard();
    } catch (err) { setError(getApiError(err)); }
    finally { setUpdatingId(''); }
  };

  const dateLabel = (date) => date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Team coordination</p><h1 className="mt-1 text-2xl font-extrabold text-slate-900">{isCoordinator ? 'Volunteer Task Board' : 'My Tasks'}</h1><p className="mt-1 text-sm text-slate-500">{isCoordinator ? 'Assign tasks to volunteers and monitor their progress.' : 'Update the status of tasks assigned to you.'}</p></div><button onClick={loadBoard} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-xs font-bold"><RefreshCw size={14} /> Refresh</button></div>
      {message && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</div>}
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {isCoordinator && <form onSubmit={createTask} className="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">Assign a task to a volunteer</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">Task title<input required maxLength={120} className="mt-1 w-full rounded-lg border p-2.5 font-normal" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Prepare registration desk" /></label>
          <label className="text-sm font-semibold">Volunteer<select required className="mt-1 w-full rounded-lg border bg-white p-2.5 font-normal" value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}><option value="">Select volunteer</option>{volunteers.map(v => <option key={v._id} value={v._id}>{v.name} ({v.email})</option>)}</select></label>
          <label className="text-sm font-semibold">Related event (optional)<select className="mt-1 w-full rounded-lg border bg-white p-2.5 font-normal" value={form.event} onChange={e => setForm({ ...form, event: e.target.value })}><option value="">No event selected</option>{events.filter(event => event.status === 'published').map(event => <option key={event._id} value={event._id}>{event.title}</option>)}</select></label>
          <label className="text-sm font-semibold">Due date<input type="date" className="mt-1 w-full rounded-lg border p-2.5 font-normal" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></label>
          <label className="text-sm font-semibold">Priority<select className="mt-1 w-full rounded-lg border bg-white p-2.5 font-normal" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        </div>
        <label className="block text-sm font-semibold">Description<textarea rows={3} maxLength={1000} className="mt-1 w-full rounded-lg border p-2.5 font-normal" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe what the volunteer needs to do." /></label>
        <button disabled={saving || volunteers.length === 0} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving ? 'Assigning...' : 'Assign Task'}</button>
        {volunteers.length === 0 && <p className="text-xs text-slate-500">No volunteer accounts found. Create volunteer accounts first.</p>}
      </form>}

      <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{isCoordinator ? 'Tasks you assigned' : 'Tasks assigned to you'}</h2><span className="text-sm text-slate-500">{tasks.length} task(s)</span></div>
      {loading ? <div className="rounded-xl border bg-white p-10 text-center text-slate-500">Loading tasks...</div> : tasks.length === 0 ? <div className="rounded-xl border border-dashed bg-white p-10 text-center"><ListTodo size={38} className="mx-auto text-slate-400" /><h3 className="mt-3 font-bold">No tasks yet</h3><p className="mt-1 text-sm text-slate-500">{isCoordinator ? 'Assign a task to a volunteer to get started.' : 'Tasks assigned to you will appear here.'}</p></div> : <div className="grid gap-4 md:grid-cols-2">{tasks.map(task => <article key={task._id} className="rounded-xl border bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-2"><h3 className="font-bold text-slate-900">{task.title}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${task.status === 'completed' ? 'bg-green-100 text-green-700' : task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>{task.status === 'in_progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}</span></div>{task.description && <p className="mt-2 text-sm text-slate-600">{task.description}</p>}<div className="mt-4 space-y-2 text-sm text-slate-500"><p className="flex items-center gap-2"><UserRound size={15} /> {isCoordinator ? `Volunteer: ${task.assignedTo?.name || 'Unknown'}` : `Assigned by: ${task.createdBy?.name || 'Coordinator'}`}</p>{task.event?.title && <p>Event: {task.event.title}</p>}<p className="flex items-center gap-2"><CalendarDays size={15} /> Due: {dateLabel(task.dueDate)}</p><p className="flex items-center gap-2"><CheckCircle2 size={15} /> Priority: <span className="capitalize">{task.priority}</span></p></div>{isVolunteer && <label className="mt-4 block text-sm font-semibold">Update my status<select disabled={updatingId === task._id} className="mt-1 w-full rounded-lg border bg-white p-2.5 font-normal" value={task.status} onChange={e => updateStatus(task._id, e.target.value)}><option value="pending">Pending</option><option value="in_progress">In Progress</option><option value="completed">Completed</option></select></label>}</article>)}</div>}
    </div>
  );
}
