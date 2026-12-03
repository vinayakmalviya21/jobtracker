import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { User, Menu } from 'lucide-react';

export function Navbar({ title = 'Dashboard', onToggleMobileMenu }) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-30 w-full">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 mr-2">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg md:hidden transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-xl font-bold text-slate-800 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-3 py-1 pr-2 sm:pr-3 bg-slate-100 rounded-full border border-slate-200 text-slate-700 text-xs font-medium">
          <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
          </div>
          <span className="hidden sm:inline max-w-[120px] truncate">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}
