import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, PlusCircle, LogOut, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function Sidebar({ isOpen = false, onClose = () => {} }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/applications', label: 'Applications', icon: Briefcase },
    { to: '/applications/new', label: 'Add Application', icon: PlusCircle },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay - only displayed when drawer is open on mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden animate-in fade-in duration-200"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar:
          - Desktop (md and above): Persistent left sidebar (md:static md:flex md:w-64)
          - Mobile (< md): Hidden when closed, slides in as fixed drawer when isOpen
      */}
      <aside
        className={`bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 select-none z-50 shrink-0 ${
          isOpen
            ? 'fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl flex translate-x-0'
            : 'hidden md:flex md:static md:w-64 md:min-h-screen'
        } transition-transform duration-200`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-1.5 rounded-lg text-white">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-white text-lg tracking-tight">JobTrackr</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Career Portal</span>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors md:hidden"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User & Logout Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 shrink-0">
          <div className="flex items-center justify-between">
            <div className="truncate pr-2">
              <p className="text-sm font-medium text-white truncate">{user?.name || 'Engineer'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email || 'Logged in'}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
