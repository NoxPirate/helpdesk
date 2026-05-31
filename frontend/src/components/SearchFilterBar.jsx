import { useState } from 'react';

const STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

export default function SearchFilterBar({ onSearch, onFilterStatus }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    onSearch(e.target.value);
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    onFilterStatus(e.target.value);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search Input */}
      <div className="relative flex-1 group">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <svg
            className="w-4 h-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </div>
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search tickets by subject, name, or email…"
          className="
            w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500
            glass-input focus:outline-none
          "
        />
      </div>

      {/* Status Filter */}
      <div className="relative min-w-[160px]">
        <select
          value={status}
          onChange={handleStatusChange}
          className="
            w-full appearance-none px-4 py-2.5 pr-10 rounded-xl text-sm text-white
            glass-input focus:outline-none cursor-pointer
          "
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value} className="bg-slate-800 text-white">
              {s.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <svg
            className="w-4 h-4 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
