import { useCallback, useEffect, useState } from 'react';
import { Building2, UserPlus, Users, RefreshCw } from 'lucide-react';
import api, { getApiError } from '../services/api';

const initialUserForm = {
  name: '',
  email: '',
  password: '',
  role: 'coordinator',
  department: ''
};

const initialVenueForm = {
  name: '',
  type: 'auditorium',
  capacity: '',
  location: '',
  facilities: ''
};

const inputClass =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

const labelClass = 'block text-sm font-semibold text-slate-700';

function getErrorMessage(error) {
  const validationErrors = error?.response?.data?.errors
    ?.map((item) => item.msg)
    .filter(Boolean)
    .join(', ');

  return validationErrors || getApiError(error);
}

function formatVenueType(type) {
  return type.replace(/_/g, ' ').replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );
}

export default function AdminManagement() {
  const [userForm, setUserForm] = useState(initialUserForm);
  const [venueForm, setVenueForm] = useState(initialVenueForm);

  const [userSubmitting, setUserSubmitting] = useState(false);
  const [venueSubmitting, setVenueSubmitting] = useState(false);

  const [userMessage, setUserMessage] = useState(null);
  const [venueMessage, setVenueMessage] = useState(null);

  const [venues, setVenues] = useState([]);
  const [venuesLoading, setVenuesLoading] = useState(true);
  const [venueLoadError, setVenueLoadError] = useState('');

  const loadVenues = useCallback(async () => {
    setVenuesLoading(true);
    setVenueLoadError('');

    try {
      const { data } = await api.get('/venues');
      setVenues(data.venues || []);
    } catch (error) {
      setVenueLoadError(getErrorMessage(error));
    } finally {
      setVenuesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVenues();
  }, [loadVenues]);

  const handleUserChange = (event) => {
    const { name, value } = event.target;

    setUserForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleVenueChange = (event) => {
    const { name, value } = event.target;

    setVenueForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    setUserSubmitting(true);
    setUserMessage(null);

    try {
      const payload = {
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        password: userForm.password,
        role: userForm.role,
        department: userForm.department.trim()
      };

      const { data } = await api.post('/auth/users', payload);

      setUserMessage({
        type: 'success',
        text: data.message || 'Account created successfully.'
      });

      setUserForm(initialUserForm);
    } catch (error) {
      setUserMessage({
        type: 'error',
        text: getErrorMessage(error)
      });
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleCreateVenue = async (event) => {
    event.preventDefault();

    setVenueSubmitting(true);
    setVenueMessage(null);

    try {
      const payload = {
        name: venueForm.name.trim(),
        type: venueForm.type,
        capacity: Number(venueForm.capacity),
        location: venueForm.location.trim(),
        facilities: venueForm.facilities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      };

      const { data } = await api.post('/venues', payload);

      setVenueMessage({
        type: 'success',
        text: data.message || 'Venue created successfully.'
      });

      setVenueForm(initialVenueForm);

      await loadVenues();
    } catch (error) {
      setVenueMessage({
        type: 'error',
        text: getErrorMessage(error)
      });
    } finally {
      setVenueSubmitting(false);
    }
  };

  const messageClass = (type) =>
    type === 'success'
      ? 'rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700'
      : 'rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700';

  return (
    <div className="space-y-7">

      {/* Page heading */}

      <section>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Administration
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Admin Management
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Create coordinator accounts, volunteer accounts and manage college venues.
        </p>
      </section>

      {/* Management forms */}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* Create user */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center gap-3">

            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Create User Account
              </h2>

              <p className="text-xs text-slate-500">
                Add coordinators and volunteers.
              </p>
            </div>

          </div>

          <form onSubmit={handleCreateUser} className="space-y-4">

            <div>
              <label className={labelClass}>Full Name</label>

              <input
                type="text"
                name="name"
                value={userForm.name}
                onChange={handleUserChange}
                placeholder="Enter full name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>

              <input
                type="email"
                name="email"
                value={userForm.email}
                onChange={handleUserChange}
                placeholder="Enter email address"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Password</label>

              <input
                type="password"
                name="password"
                value={userForm.password}
                onChange={handleUserChange}
                placeholder="Minimum 6 characters"
                minLength={6}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Account Role</label>

              <select
                name="role"
                value={userForm.role}
                onChange={handleUserChange}
                className={inputClass}
              >
                <option value="coordinator">Coordinator</option>
                <option value="volunteer">Volunteer</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Department (Optional)
              </label>

              <input
                type="text"
                name="department"
                value={userForm.department}
                onChange={handleUserChange}
                placeholder="Enter department"
                className={inputClass}
              />
            </div>

            {userMessage && (
              <p className={messageClass(userMessage.type)} role="status">
                {userMessage.text}
              </p>
            )}

            <button
              type="submit"
              disabled={userSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus size={17} />

              {userSubmitting ? 'Creating Account...' : 'Create User Account'}
            </button>

          </form>

        </section>

        {/* Create venue */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center gap-3">

            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Building2 size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Create Venue
              </h2>

              <p className="text-xs text-slate-500">
                Add a college venue to the catalogue.
              </p>
            </div>

          </div>

          <form onSubmit={handleCreateVenue} className="space-y-4">

            <div>
              <label className={labelClass}>Venue Name</label>

              <input
                type="text"
                name="name"
                value={venueForm.name}
                onChange={handleVenueChange}
                placeholder="Example: Main Auditorium"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Venue Type</label>

              <select
                name="type"
                value={venueForm.type}
                onChange={handleVenueChange}
                className={inputClass}
                required
              >
                <option value="auditorium">Auditorium</option>
                <option value="seminar_hall">Seminar Hall</option>
                <option value="classroom">Classroom</option>
                <option value="lab">Laboratory</option>
                <option value="ground">Ground</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Capacity</label>

              <input
                type="number"
                name="capacity"
                value={venueForm.capacity}
                onChange={handleVenueChange}
                placeholder="Enter maximum capacity"
                min="1"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Location</label>

              <input
                type="text"
                name="location"
                value={venueForm.location}
                onChange={handleVenueChange}
                placeholder="Example: Main Block"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Facilities</label>

              <input
                type="text"
                name="facilities"
                value={venueForm.facilities}
                onChange={handleVenueChange}
                placeholder="Projector, WiFi, AC"
                className={inputClass}
              />

              <p className="mt-1 text-xs text-slate-400">
                Separate facilities using commas.
              </p>
            </div>

            {venueMessage && (
              <p className={messageClass(venueMessage.type)} role="status">
                {venueMessage.text}
              </p>
            )}

            <button
              type="submit"
              disabled={venueSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Building2 size={17} />

              {venueSubmitting ? 'Creating Venue...' : 'Create Venue'}
            </button>

          </form>

        </section>

      </div>

      {/* Existing venues */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Existing Venues
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Active venues registered in CampusSync.
            </p>
          </div>

          <button
            type="button"
            onClick={loadVenues}
            disabled={venuesLoading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

        </div>

        {venueLoadError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {venueLoadError}
          </p>
        )}

        {venuesLoading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading venues...
          </p>
        ) : venues.length === 0 ? (
          <p className="rounded-xl bg-slate-50 py-8 text-center text-sm text-slate-500">
            No active venues found. Create your first venue above.
          </p>
        ) : (

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {venues.map((venue) => (
              <div
                key={venue._id}
                className="rounded-xl border border-slate-200 p-4"
              >

                <div className="flex items-start justify-between gap-2">

                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Building2 size={18} />
                  </div>

                  <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold text-green-700">
                    Active
                  </span>

                </div>

                <h3 className="mt-3 font-bold text-slate-900">
                  {venue.name}
                </h3>

                <p className="mt-1 text-xs capitalize text-slate-500">
                  {formatVenueType(venue.type)}
                </p>

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <p>Capacity: {venue.capacity}</p>
                  <p>Location: {venue.location || 'Not specified'}</p>
                </div>

                {venue.facilities?.length > 0 && (
                  <p className="mt-3 text-xs text-slate-500">
                    Facilities: {venue.facilities.join(', ')}
                  </p>
                )}

              </div>
            ))}

          </div>

        )}

      </section>

    </div>
  );
}