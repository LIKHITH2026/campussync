import { useCallback, useEffect, useState } from 'react'
import { Building2, MapPin, Users, RefreshCw } from 'lucide-react'
import api, { getApiError } from '../services/api'

function extractList(payload) {
  const candidates = [payload?.venues, payload?.data?.venues, payload?.data, payload?.results, payload]
  return candidates.find(Array.isArray) || []
}

export default function Venues() {
  const [venues, setVenues] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const loadVenues = useCallback(async () => {
    setLoading(true); setError('')
    try { const response = await api.get('/venues'); setVenues(extractList(response.data)) }
    catch (err) { setError(getApiError(err)) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { loadVenues() }, [loadVenues])

  return <div className="space-y-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Campus spaces</p><h1 className="mt-1 text-2xl font-extrabold text-slate-900">Venue management</h1><p className="mt-1 text-sm text-slate-500">Venue records are loaded from your existing backend.</p></div><button onClick={loadVenues} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"><RefreshCw size={14} /> Refresh</button></div>
    {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading venues…</div> : error ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{error}<p className="mt-2 text-xs">Confirm that the backend is running and GET /api/venues is available.</p></div> : venues.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Building2 size={22} /></div><h2 className="mt-4 text-sm font-extrabold text-slate-800">No venues found</h2><p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">The API responded successfully, but there are no venue records to display yet.</p></div> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{venues.map((venue, index) => { const id = venue._id || venue.id || index; const title = venue.name || venue.venueName || venue.title || `Venue ${index + 1}`; const location = venue.location || venue.building || venue.block || 'Location not specified'; const capacity = venue.capacity ?? venue.maxCapacity; return <article key={id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Building2 size={19} /></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold capitalize text-emerald-700">{venue.status || 'Listed'}</span></div><h2 className="mt-4 text-base font-extrabold text-slate-800">{title}</h2><p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><MapPin size={14} />{location}</p>{capacity !== undefined && <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><Users size={14} />Capacity: {capacity}</p>}</article> })}</div>}
  </div>
}
