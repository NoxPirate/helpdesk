import { useState, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import CreateTicketForm from './components/CreateTicketForm';
import TicketDetails from './components/TicketDetails';

export default function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'create'
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleSelectTicket = (ticketId) => {
    setSelectedTicketId(ticketId);
  };

  const handleCloseDetails = () => {
    setSelectedTicketId(null);
  };

  const handleTicketUpdated = () => {
    triggerRefresh();
  };

  const handleTicketCreated = () => {
    setView('dashboard');
    triggerRefresh();
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Decorative Orbs */}
      <div className="fixed top-[-200px] left-[-200px] w-[600px] h-[600px] bg-violet-600/8 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-[-300px] right-[-200px] w-[700px] h-[700px] bg-blue-600/6 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-[40%] right-[10%] w-[400px] h-[400px] bg-emerald-600/4 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="
              relative w-10 h-10 rounded-xl
              bg-gradient-to-br from-violet-500 to-violet-700
              flex items-center justify-center
              shadow-lg shadow-violet-500/30
              glow-violet
            ">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.75 4.5v15a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25-2.25v-15a2.25 2.25 0 00-2.25-2.25h-12a2.25 2.25 0 00-2.25 2.25z" />
              </svg>
              <div className="absolute inset-0 rounded-xl bg-white/10 opacity-0 hover:opacity-100 transition-opacity duration-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Helpdesk
              </h1>
              <p className="text-xs text-slate-500">Ticket Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {view === 'create' ? (
              <button
                onClick={() => setView('dashboard')}
                className="
                  flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                  text-slate-400 hover:text-white glass-light
                  active:scale-[0.98] transition-all duration-300
                "
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                Back to Dashboard
              </button>
            ) : (
              <button
                onClick={() => setView('create')}
                className="
                  flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white
                  bg-gradient-to-r from-violet-600 to-violet-500
                  hover:from-violet-500 hover:to-violet-400
                  active:scale-[0.98]
                  transition-all duration-300
                  shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30
                  group relative overflow-hidden
                "
              >
                <span className="relative z-10 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  New Ticket
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main>
          {view === 'create' ? (
            <div className="max-w-2xl mx-auto">
              <div className="glass rounded-2xl p-6 glow-violet">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center">
                    <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Create New Ticket</h2>
                    <p className="text-xs text-slate-500">Fill in the details below to submit a support request</p>
                  </div>
                </div>
                <CreateTicketForm
                  onCreated={handleTicketCreated}
                  onCancel={() => setView('dashboard')}
                />
              </div>
            </div>
          ) : (
            <Dashboard
              onSelectTicket={handleSelectTicket}
              onNewTicket={() => setView('create')}
              refreshKey={refreshKey}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-12 text-center">
          <p className="text-xs text-slate-600">
            Built with React + Tailwind CSS · Helpdesk v1.0
          </p>
        </footer>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicketId && (
        <TicketDetails
          ticketId={selectedTicketId}
          onClose={handleCloseDetails}
          onUpdated={handleTicketUpdated}
        />
      )}
    </div>
  );
}
