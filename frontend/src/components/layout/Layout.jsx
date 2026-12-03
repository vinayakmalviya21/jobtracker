import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export function Layout() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Automatically close mobile menu when navigating to a new route
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/dashboard')) return 'Overview & Analytics';
    if (pathname === '/applications/new') return 'New Job Application';
    if (pathname.includes('/edit')) return 'Edit Application';
    if (pathname.startsWith('/applications/')) return 'Application Details';
    if (pathname.startsWith('/applications')) return 'My Applications';
    return 'JobTrackr';
  };

  return (
    <div className="flex min-h-screen bg-slate-50 relative overflow-x-hidden w-full">
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden">
        <Navbar
          title={getPageTitle(location.pathname)}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
        <main className="flex-1 p-3.5 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
