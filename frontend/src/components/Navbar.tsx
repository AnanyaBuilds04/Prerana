import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Compass,
  LayoutDashboard,
  User,
  Sparkles,
  RotateCcw,
  CheckCheck,
  Clock,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatInitials } from '../lib/format';

export const Navbar: React.FC = () => {
  const {
    profile,
    unreadNotifsCount,
    notifications,
    markAllNotificationsRead,
    resetDemoUser,
    loadDemoUser,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Detect scroll for sticky blur effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setShowBellDropdown(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResetDemo = async () => {
    setShowUserDropdown(false);
    await resetDemoUser();
    navigate('/');
  };

  const handleSwitchPersona = async (id: string) => {
    setShowUserDropdown(false);
    await loadDemoUser(id);
    navigate('/dashboard');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/opportunities', label: 'Opportunities', icon: <Compass className="w-4 h-4" /> },
    { to: '/saved', label: 'Saved & Deadlines', icon: <Bookmark className="w-4 h-4" /> },
    { to: '/how-it-matches', label: 'How It Matches', icon: <Layers className="w-4 h-4" /> },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? 'bg-cream/90 backdrop-blur-md border-b border-sand shadow-warm-sm'
            : 'bg-cream border-b border-sand/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            to={profile ? '/dashboard' : '/'}
            className="flex items-center gap-2 group focus:outline-none"
            aria-label="PRERANA Home"
          >
            <span className="font-serif text-2xl font-bold tracking-tight text-deep-brown group-hover:text-warm-brown transition-colors">
              PRERANA
            </span>
            <span className="w-2 h-2 rounded-full bg-warm-brown group-hover:bg-amber-status transition-colors" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-beige text-deep-brown border border-sand shadow-warm-sm'
                      : 'text-muted-brown hover:text-deep-brown hover:bg-beige/40'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons & Profile Dropdown */}
          <div className="flex items-center gap-3">
            {/* Bell Notifications */}
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => setShowBellDropdown((prev) => !prev)}
                className="relative p-2 rounded-xl text-muted-brown hover:text-deep-brown hover:bg-beige/50 transition-colors focus:outline-none focus:ring-2 focus:ring-warm-brown/30"
                aria-label={`Notifications, ${unreadNotifsCount} unread`}
              >
                <Bell className="w-5 h-5" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-terracotta text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Panel */}
              {showBellDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface border border-sand rounded-2xl shadow-warm-lg p-4 z-50 animate-slide-up">
                  <div className="flex items-center justify-between pb-3 border-b border-sand mb-3">
                    <div className="flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-warm-brown" />
                      <span className="font-serif text-sm font-bold text-deep-brown">
                        Notifications & Alerts
                      </span>
                    </div>
                    {unreadNotifsCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-warm-brown hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3 h-3" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2.5 custom-scrollbar pr-1">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-muted-brown">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 rounded-xl border transition-colors ${
                            notif.read
                              ? 'bg-cream/40 border-sand/60'
                              : 'bg-warm-brown/5 border-warm-brown/30'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {notif.type === 'deadline' ? (
                              <Clock className="w-4 h-4 text-terracotta flex-shrink-0 mt-0.5" />
                            ) : notif.type === 'match' ? (
                              <Sparkles className="w-4 h-4 text-warm-brown flex-shrink-0 mt-0.5" />
                            ) : (
                              <Bell className="w-4 h-4 text-muted-brown flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1 min-w-0">
                              <h5 className="text-xs font-bold text-deep-brown">
                                {notif.title}
                              </h5>
                              <p className="text-[11px] text-muted-brown mt-0.5 leading-snug">
                                {notif.message}
                              </p>
                              <span className="text-[10px] text-muted-brown/70 mt-1 block">
                                {notif.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar or Onboarding CTA */}
            {profile ? (
              <div className="relative" ref={userRef}>
                <button
                  type="button"
                  onClick={() => setShowUserDropdown((prev) => !prev)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-beige/60 transition-colors border border-sand focus:outline-none focus:ring-2 focus:ring-warm-brown/30"
                  aria-label="User profile menu"
                >
                  <div className="w-8 h-8 rounded-full bg-warm-brown text-white font-serif text-xs font-bold flex items-center justify-center shadow-warm-sm">
                    {formatInitials(profile.name)}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-brown mr-1 hidden sm:block" />
                </button>

                {/* User Dropdown */}
                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-surface border border-sand rounded-2xl shadow-warm-lg p-2.5 z-50 animate-slide-up">
                    <div className="px-3 py-2 border-b border-sand/70 mb-1.5">
                      <div className="font-serif text-sm font-bold text-deep-brown line-clamp-1">
                        {profile.name}
                      </div>
                      <div className="text-xs text-muted-brown line-clamp-1">
                        {profile.branch} · Yr {profile.year}
                      </div>
                      <div className="text-[11px] text-warm-brown font-semibold mt-0.5">
                        CGPA {profile.cgpa.toFixed(1)} / 10
                      </div>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-deep-brown hover:bg-beige/50 transition-colors"
                    >
                      <User className="w-4 h-4 text-warm-brown" />
                      <span>View & Edit Profile</span>
                    </Link>

                    {/* Switch Persona for Pitch Showcase */}
                    <div className="pt-2 mt-2 border-t border-sand/70">
                      <div className="px-3 pb-1 text-[10px] uppercase font-bold tracking-wider text-muted-brown">
                        Switch Persona (Live Demo)
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSwitchPersona('demo-ananya')}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                          profile.id === 'demo-ananya' || profile.name === 'Ananya Rao'
                            ? 'bg-warm-brown/10 text-warm-brown font-bold'
                            : 'text-deep-brown hover:bg-beige/40'
                        }`}
                      >
                        <span>Ananya (AI/DS 2nd Yr)</span>
                        {(profile.id === 'demo-ananya' || profile.name === 'Ananya Rao') && <span className="text-[10px]">Active</span>}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchPersona('alternate-rohan')}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                          profile.id === 'alternate-rohan' || profile.name === 'Rohan Sharma'
                            ? 'bg-warm-brown/10 text-warm-brown font-bold'
                            : 'text-deep-brown hover:bg-beige/40'
                        }`}
                      >
                        <span>Rohan (Mech 3rd Yr)</span>
                        {(profile.id === 'alternate-rohan' || profile.name === 'Rohan Sharma') && <span className="text-[10px]">Active</span>}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchPersona('alternate-priya')}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                          profile.id === 'alternate-priya' || profile.name === 'Priya Sundaram'
                            ? 'bg-warm-brown/10 text-warm-brown font-bold'
                            : 'text-deep-brown hover:bg-beige/40'
                        }`}
                      >
                        <span>Priya (Finance 4th Yr)</span>
                        {(profile.id === 'alternate-priya' || profile.name === 'Priya Sundaram') && <span className="text-[10px]">Active</span>}
                      </button>
                    </div>

                    {/* Reset Demo Action */}
                    <div className="pt-2 mt-2 border-t border-sand/70">
                      <button
                        type="button"
                        onClick={handleResetDemo}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-terracotta hover:bg-terracotta/10 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Demo Data</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchPersona('demo-ananya')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand bg-beige/40 text-deep-brown text-xs font-semibold hover:bg-beige/80 transition-colors"
                >
                  <Sparkles className="w-3 h-3 text-warm-brown" />
                  <span>Try Demo Profile</span>
                </button>
                <Link
                  to="/onboarding"
                  className="px-4 py-2 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-sand px-2 py-1.5 flex items-center justify-around shadow-warm-lg"
        aria-label="Mobile Navigation"
      >
        <Link
          to={profile ? '/dashboard' : '/'}
          className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] font-semibold ${
            location.pathname === '/' || location.pathname === '/dashboard'
              ? 'text-warm-brown'
              : 'text-muted-brown'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Feed</span>
        </Link>
        <Link
          to="/opportunities"
          className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] font-semibold ${
            location.pathname.startsWith('/opportunities')
              ? 'text-warm-brown'
              : 'text-muted-brown'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </Link>
        <Link
          to="/saved"
          className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] font-semibold ${
            location.pathname === '/saved' ? 'text-warm-brown' : 'text-muted-brown'
          }`}
        >
          <Bookmark className="w-5 h-5" />
          <span>Saved</span>
        </Link>
        <Link
          to="/how-it-matches"
          className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] font-semibold ${
            location.pathname === '/how-it-matches' ? 'text-warm-brown' : 'text-muted-brown'
          }`}
        >
          <Layers className="w-5 h-5" />
          <span>Pipeline</span>
        </Link>
        <Link
          to={profile ? '/profile' : '/onboarding'}
          className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] font-semibold ${
            location.pathname === '/profile' || location.pathname === '/onboarding'
              ? 'text-warm-brown'
              : 'text-muted-brown'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
};
