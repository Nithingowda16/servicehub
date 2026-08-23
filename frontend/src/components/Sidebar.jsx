import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  Briefcase,
  Clock,
  User,
  Users,
  ShieldCheck,
  FolderTree,
  Wrench,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const isProvider = user.role === 'PROVIDER';
  const isAdmin = user.role === 'ADMIN';

  const providerLinks = [
    { to: '/provider/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/provider/bookings', label: 'Booking Requests', icon: Calendar },
    { to: '/provider/services', label: 'My Services', icon: Briefcase },
    { to: '/provider/availability', label: 'Weekly Schedule', icon: Clock },
    { to: '/provider/profile', label: 'Business Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Analytics & Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Directory', icon: Users },
    { to: '/admin/providers', label: 'Providers Verification', icon: ShieldCheck },
    { to: '/admin/categories', label: 'Categories Taxonomy', icon: FolderTree },
    { to: '/admin/services', label: 'Services Moderation', icon: Wrench },
    { to: '/admin/bookings', label: 'Global Bookings', icon: Calendar },
    { to: '/admin/reports', label: 'Business Reports', icon: FileSpreadsheet },
  ];

  const links = isAdmin ? adminLinks : isProvider ? providerLinks : [];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800 p-4 min-h-[calc(100vh-5rem)] flex flex-col justify-between">
      <div className="space-y-6">
        
        {/* Role Header */}
        <div className="px-3 py-2 bg-slate-900/60 rounded-xl border border-slate-800/80">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block mb-0.5">
            {user.role} PORTAL
          </span>
          <span className="text-sm font-bold text-white truncate block">{user.name}</span>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600 to-cyan-600 text-white shadow-lg shadow-brand-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/80'
                  }`
                }
              >
                <Icon className="w-4 h-4 mr-3 shrink-0" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500 text-center">
        Smart ServiceHub Platform v1.0
      </div>
    </aside>
  );
};

export default Sidebar;
