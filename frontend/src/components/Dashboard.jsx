import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchTickets } from '../api';
import StatusBadge from './StatusBadge';
import SearchFilterBar from './SearchFilterBar';

export default function Dashboard({ onSelectTicket, onNewTicket, refreshKey }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const searchRef = useRef('');
  const statusRef = useRef('');

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTickets({
        status: statusRef.current || undefined,
        search: searchRef.current || undefined,
      });
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets, refreshKey]);

  // Debounce search
  const debounceRef = useRef(null);
  const handleSearch = (value) => {
    searchRef.current = value;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(loadTickets, 350);
  };

  const handleFilterStatus = (value) => {
    statusRef.current = value;
    loadTickets();
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    inProgress: tickets.filter((t) => t.status === 'in-progress').length,
    resolved: tickets.filter((t) => t.status === 'resolved').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Tickets" value={stats.total} icon={TotalIcon} gradient="from-violet-500/20 to-violet-600/5" />
        <StatCard label="Open" value={stats.open} icon={OpenIcon} gradient="from-blue-500/20 to-blue-600/5" />
        <StatCard label="In Progress" value={stats.inProgress} icon={ProgressIcon} gradient="from-amber-500/20 to-amber-600/5" />
        <StatCard label="Resolved" value={stats.resolved} icon={ResolvedIcon} gradient="from-emerald-500/20 to-emerald-600/5" />
      </div>

      {/* Search & Filter */}
      <SearchFilterBar onSearch={handleSearch} onFilterStatus={handleFilterStatus} />

      {/* Ticket Table */}
      <div className="glass rounded-2xl overflow-hidden">
        {/* Table Header */}
        <div className="hidden md:grid md:grid-cols-[1fr_1fr_120px_100px_100px] gap-4 px-6 py-3 border-b border-slate-700/50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>Subject</span>
          <span>Submitted by</span>
          <span>Status</span>
          <span>Created</span>
          <span className="text-right">Action</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
              <p className="text-xs text-slate-500">Loading tickets…</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <svg className="w-10 h-10 mb-2 text-red-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <p className="text-sm text-red-400">{error}</p>
            <button onClick={loadTickets} className="mt-3 text-xs text-violet-400 hover:text-violet-300 transition-colors">
              Try again
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <svg className="w-14 h-14 mb-3 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3" />
            </svg>
            <p className="text-sm font-medium text-slate-400">No tickets found</p>
            <p className="text-xs text-slate-600 mt-1">Create a ticket to get started</p>
            <button
              onClick={onNewTicket}
              className="mt-4 px-4 py-2 rounded-lg text-xs font-medium text-violet-400 bg-violet-500/10 hover:bg-violet-500/20 transition-colors"
            >
              + New Ticket
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/30">
            {tickets.map((ticket, i) => (
              <div
                key={ticket.id || ticket.ticket_id}
                onClick={() => onSelectTicket(ticket.ticket_id)}
                className="
                  grid grid-cols-1 md:grid-cols-[1fr_1fr_120px_100px_100px] gap-2 md:gap-4
                  px-6 py-4 cursor-pointer
                  hover:bg-white/[0.02] transition-all duration-300
                  group animate-slide-up
                "
                style={{ animationDelay: `${i * 40}ms` }}
              >
                {/* Subject */}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate group-hover:text-violet-300 transition-colors duration-300">
                    {ticket.subject}
                  </p>
                  <p className="text-xs text-slate-500 truncate md:hidden mt-0.5">
                    {ticket.name} · {ticket.email}
                  </p>
                </div>

                {/* Submitted by */}
                <div className="hidden md:block min-w-0">
                  <p className="text-sm text-slate-300 truncate">{ticket.name}</p>
                  <p className="text-xs text-slate-500 truncate">{ticket.email}</p>
                </div>

                {/* Status */}
                <div className="flex items-center">
                  <StatusBadge status={ticket.status} />
                </div>

                {/* Created */}
                <div className="hidden md:flex items-center">
                  <span className="text-xs text-slate-500">{formatDate(ticket.created_at)}</span>
                </div>

                {/* Action */}
                <div className="hidden md:flex items-center justify-end">
                  <span className="
                    text-xs text-slate-600 group-hover:text-violet-400
                    transition-all duration-300
                    flex items-center gap-1
                  ">
                    View
                    <svg className="w-3 h-3 translate-x-0 group-hover:translate-x-0.5 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Stats Card ── */
function StatCard({ label, value, icon: Icon, gradient }) {
  return (
    <div className={`glass rounded-xl p-4 bg-gradient-to-br ${gradient} shimmer`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</span>
        <Icon />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

/* ── Stat Icons ── */
function TotalIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center">
      <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
      </svg>
    </div>
  );
}

function OpenIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
      <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3" />
      </svg>
    </div>
  );
}

function ProgressIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
      <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
}

function ResolvedIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
      <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
}
