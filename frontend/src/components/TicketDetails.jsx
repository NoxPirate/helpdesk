import { useState, useEffect, useRef } from 'react';
import { fetchTicket, updateTicket } from '../api';
import StatusBadge from './StatusBadge';

const STATUSES = ['open', 'in-progress', 'resolved', 'closed'];

export default function TicketDetails({ ticketId, onClose, onUpdated }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');
  const overlayRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchTicket(ticketId)
      .then((data) => {
        if (!cancelled) {
          setTicket(data);
          setNewStatus(data.status);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [ticketId]);

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleUpdate = async () => {
    setUpdateError('');
    setUpdateSuccess('');
    setUpdating(true);
    try {
      const payload = { status: newStatus };
      if (note.trim()) payload.note = note.trim();
      const updated = await updateTicket(ticketId, payload);
      setTicket(updated);
      setNote('');
      setUpdateSuccess('Ticket updated successfully!');
      onUpdated?.(updated);
      setTimeout(() => setUpdateSuccess(''), 3000);
    } catch (err) {
      setUpdateError(err.message || 'Update failed.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="
        fixed inset-0 z-50 flex items-center justify-center p-4
        bg-black/60 backdrop-blur-sm
        animate-fade-in
      "
    >
      <div className="
        relative w-full max-w-2xl max-h-[90vh] overflow-y-auto
        glass rounded-2xl p-0
        animate-scale-in glow-violet
      ">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-xl rounded-t-2xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/15 text-violet-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.75 4.5v15a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25-2.25v-15a2.25 2.25 0 00-2.25-2.25h-12a2.25 2.25 0 00-2.25 2.25z" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-white truncate">
              {loading ? 'Loading…' : ticket?.ticket_id}
            </h2>
            {ticket && <StatusBadge status={ticket.status} />}
          </div>
          <button
            onClick={onClose}
            className="
              flex items-center justify-center w-8 h-8 rounded-lg
              text-slate-500 hover:text-white hover:bg-slate-700/50
              transition-all duration-200 active:scale-90
            "
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          </div>
        ) : ticket ? (
          <div className="px-6 py-5 space-y-6">
            {/* Ticket Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoBlock label="Subject" value={ticket.subject} full />
              <InfoBlock label="Submitted by" value={ticket.name} />
              <InfoBlock label="Email" value={ticket.email} />
              <InfoBlock label="Created" value={formatDate(ticket.created_at)} />
              <InfoBlock label="Last Updated" value={formatDate(ticket.updated_at)} />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Description</h3>
              <div className="px-4 py-3 rounded-xl glass-light text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </div>
            </div>

            {/* Notes Timeline */}
            {ticket.notes && ticket.notes.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Notes ({ticket.notes.length})
                </h3>
                <div className="space-y-2">
                  {ticket.notes.map((n, i) => (
                    <div
                      key={n.id || i}
                      className="
                        flex gap-3 px-4 py-3 rounded-xl glass-light
                        animate-slide-up
                      "
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <div className="flex flex-col items-center pt-1">
                        <div className="w-2 h-2 rounded-full bg-violet-500" />
                        {i < ticket.notes.length - 1 && (
                          <div className="w-px flex-1 bg-gradient-to-b from-violet-500/40 to-transparent mt-1" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-300 leading-relaxed">{n.content}</p>
                        <p className="text-xs text-slate-500 mt-1">{formatDate(n.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Update Section */}
            <div className="border-t border-slate-700/50 pt-5 space-y-4">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Update Ticket</h3>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative sm:w-48">
                  <label className="block text-xs text-slate-500 mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="
                      w-full appearance-none px-4 py-2.5 pr-10 rounded-xl text-sm text-white
                      glass-input focus:outline-none cursor-pointer
                    "
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-slate-800 text-white">
                        {s.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 bottom-3 pointer-events-none">
                    <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-xs text-slate-500 mb-1">Add Note (optional)</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note or comment…"
                    rows={2}
                    className="
                      w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500
                      glass-input focus:outline-none resize-none
                    "
                  />
                </div>
              </div>

              {updateError && (
                <div className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-scale-in">
                  {updateError}
                </div>
              )}
              {updateSuccess && (
                <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-scale-in">
                  {updateSuccess}
                </div>
              )}

              <button
                onClick={handleUpdate}
                disabled={updating}
                className="
                  px-5 py-2.5 rounded-xl text-sm font-semibold text-white
                  bg-gradient-to-r from-violet-600 to-violet-500
                  hover:from-violet-500 hover:to-violet-400
                  active:scale-[0.98]
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all duration-300
                  shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30
                  flex items-center gap-2
                "
              >
                {updating && (
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {updating ? 'Updating…' : 'Update Ticket'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <svg className="w-12 h-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <p className="text-sm">Ticket not found.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoBlock({ label, value, full }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className="text-sm text-white font-medium truncate">{value || '—'}</p>
    </div>
  );
}
