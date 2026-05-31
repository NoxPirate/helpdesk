import { useState } from 'react';
import { createTicket } from '../api';

export default function CreateTicketForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name || !form.email || !form.subject || !form.description) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      const result = await createTicket(form);
      setSuccess(`Ticket created! ID: ${result.ticket_id}`);
      setForm({ name: '', email: '', subject: '', description: '' });
      setTimeout(() => {
        onCreated?.(result);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to create ticket.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `
    w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500
    glass-input focus:outline-none
  `;

  return (
    <div className="animate-slide-up">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Two column layout for name/email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={update('name')}
              placeholder="John Doe"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="john@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
            Subject
          </label>
          <input
            type="text"
            value={form.subject}
            onChange={update('subject')}
            placeholder="Brief summary of your issue"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
            Description
          </label>
          <textarea
            value={form.description}
            onChange={update('description')}
            placeholder="Describe your issue in detail…"
            rows={4}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Error / Success Messages */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-scale-in">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-scale-in">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {success}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="
              relative px-6 py-2.5 rounded-xl text-sm font-semibold text-white
              bg-gradient-to-r from-violet-600 to-violet-500
              hover:from-violet-500 hover:to-violet-400
              active:scale-[0.98]
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-300
              shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30
              overflow-hidden group
            "
          >
            <span className="relative z-10 flex items-center gap-2">
              {loading && (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {loading ? 'Creating…' : 'Create Ticket'}
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="
              px-6 py-2.5 rounded-xl text-sm font-medium text-slate-400
              hover:text-white glass-light
              active:scale-[0.98]
              transition-all duration-300
            "
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
