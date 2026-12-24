import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  CalendarPlus,
  ClipboardList,
  ListTodo,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';

export default function Sidebar({ user }) {
  const role = user?.role;

  const links = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'College Events', to: '/calendar', icon: CalendarDays },
    { label: 'Venues', to: '/venues', icon: Building2 }
  ];

  if (role === 'admin') {
    links.push({
      label: 'Admin Management',
      to: '/admin',
      icon: ShieldCheck
    });
  }

  if (role === 'coordinator') {
    links.push(
      { label: 'Create Event', to: '/event-request', icon: CalendarPlus },
      { label: 'Manage My Events', to: '/my-events', icon: ClipboardList },
      { label: 'Task Board', to: '/tasks', icon: ListTodo }
    );
  }

  if (role === 'volunteer') {
    links.push({
      label: 'My Tasks',
      to: '/tasks',
      icon: ListTodo
    });
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-r border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-[248px]">

      <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">

        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-white">
          <GraduationCap size={22} />
        </div>

        <div>
          <p className="text-lg font-extrabold tracking-tight text-slate-900">
            CampusSync
          </p>

          <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-slate-400">
            College events
          </p>
        </div>

      </div>

      <div className="px-4 pt-6">

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">

          {links.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}

        </nav>

      </div>

      <div className="mt-auto p-4">

        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-4 text-white">

          <p className="text-sm font-bold">CampusSync</p>

          <p className="mt-1 text-xs leading-5 text-indigo-100">
            Events, volunteers and students in sync.
          </p>

        </div>

      </div>

    </aside>
  );
}