import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ClipboardList, ListTodo, Plus, Users, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role;
  const name = user?.name || user?.fullName || user?.email?.split('@')[0] || 'there';
  const [eventCount, setEventCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const eventUrl = role === 'coordinator' ? '/events/manage' : '/events';

        const [eventResponse, taskResponse] = await Promise.all([
          api.get(eventUrl),
          role === 'coordinator' || role === 'volunteer'
            ? api.get('/tasks')
            : Promise.resolve({ data: { count: 0 } })
        ]);

        if (active) {
          setEventCount(eventResponse.data.count ?? eventResponse.data.events?.length ?? 0);
          setTaskCount(taskResponse.data.count ?? taskResponse.data.tasks?.length ?? 0);
        }
      } catch {
        // The destination pages show the detailed API error if an endpoint is unavailable.
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [role]);

  const cards = role === 'coordinator'
    ? [
        { label: 'Events you manage', value: eventCount, icon: CalendarDays, to: '/my-events' },
        { label: 'Tasks you assigned', value: taskCount, icon: ListTodo, to: '/tasks' }
      ]
    : role === 'volunteer'
      ? [
          { label: 'Events published', value: eventCount, icon: CalendarDays, to: '/calendar' },
          { label: 'Your assigned tasks', value: taskCount, icon: ClipboardList, to: '/tasks' }
        ]
      : [
          { label: 'Upcoming college events', value: eventCount, icon: CalendarDays, to: '/calendar' }
        ];

  return (
    <div className="space-y-7">

      {/* Welcome section */}

      <section className="rounded-3xl bg-gradient-to-r from-indigo-700 to-violet-600 p-7 text-white shadow-lg md:p-9">

        <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">
          CampusSync workspace
        </p>

        <h1 className="mt-3 text-2xl font-extrabold md:text-3xl">
          Welcome, {name}!
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
          {role === 'coordinator' && 'Create college events, coordinate volunteers and keep track of assigned work.'}

          {role === 'volunteer' && 'See your assigned work, update your task progress and stay informed about college events.'}

          {role === 'student' && 'Explore published college events, dates, venues and event details.'}

          {role === 'admin' && 'Manage coordinator accounts, volunteer accounts and college venues from your administration workspace.'}
        </p>

        {/* Dashboard buttons */}

        <div className="mt-6 flex flex-wrap gap-3">

          {role === 'admin' && (
            <Link
              to="/admin"
              className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-700"
            >
              Manage Users & Venues
            </Link>
          )}

          {role === 'coordinator' && (
            <Link
              to="/event-request"
              className="rounded-xl px-4 py-2.5 text-xs font-bold transition hover:bg-indigo-50"
              style={{
                backgroundColor: '#ffffff',
                color: '#4338ca'
              }}
            >
              Create an event
            </Link>
          )}

          {role === 'volunteer' && (
            <Link
              to="/tasks"
              className="rounded-xl px-4 py-2.5 text-xs font-bold"
              style={{
                backgroundColor: '#ffffff',
                color: '#4338ca'
              }}
            >
              View my tasks
            </Link>
          )}

          <Link
            to="/calendar"
            className="rounded-xl border px-4 py-2.5 text-xs font-bold transition hover:bg-white/10"
            style={{
              backgroundColor: 'rgba(255,255,255,0.14)',
              borderColor: 'rgba(255,255,255,0.5)',
              color: '#ffffff'
            }}
          >
            Browse events
          </Link>

        </div>
      </section>

      {/* Statistics cards */}

      <section className="grid gap-4 sm:grid-cols-2">

        {cards.map(({ label, value, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
          >
            <div className="flex items-center justify-between">

              <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={20} />
              </div>

              <ArrowRight size={17} className="text-slate-300" />

            </div>

            <p className="mt-4 text-2xl font-extrabold text-slate-900">
              {value}
            </p>

            <p className="mt-1 text-xs font-medium text-slate-500">
              {label}
            </p>

          </Link>
        ))}

      </section>

      {/* Quick access cards */}

      <section className="grid gap-4 md:grid-cols-2">

        <Link
          to="/calendar"
          className="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md"
        >
          <div className="flex items-center gap-3">

            <CalendarDays className="text-indigo-600" />

            <div>
              <h2 className="text-sm font-bold text-slate-800">
                College Events
              </h2>

              <p className="text-xs text-slate-500">
                View published event details and schedules.
              </p>
            </div>

          </div>
        </Link>

        {role === 'coordinator' && (
          <Link
            to="/tasks"
            className="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md"
          >
            <div className="flex items-center gap-3">

              <Users className="text-indigo-600" />

              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Volunteer Tasks
                </h2>

                <p className="text-xs text-slate-500">
                  Assign tasks and monitor volunteer progress.
                </p>
              </div>

            </div>
          </Link>
        )}

        {role === 'volunteer' && (
          <Link
            to="/tasks"
            className="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md"
          >
            <div className="flex items-center gap-3">

              <ClipboardList className="text-indigo-600" />

              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  My Tasks
                </h2>

                <p className="text-xs text-slate-500">
                  Update the status of your assigned tasks.
                </p>
              </div>

            </div>
          </Link>
        )}

        {role === 'student' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <div className="flex items-center gap-3">

              <Plus className="text-indigo-600" />

              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Stay informed
                </h2>

                <p className="text-xs text-slate-500">
                  Check the event calendar for upcoming activities.
                </p>
              </div>

            </div>

          </div>
        )}

      </section>

    </div>
  );
}