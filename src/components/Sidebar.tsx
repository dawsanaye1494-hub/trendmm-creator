import { NavLink } from 'react-router-dom';
import {
  Activity, BarChart3, Bell, CalendarDays, Clapperboard, Compass, FileText,
  Lightbulb, MessageCircle, Settings, Sparkles, Tags, Users, Telescope,
} from 'lucide-react';
import { useWorkspace } from '../lib/workspace';

const links = [
  { to: '/dashboard', label: 'Overview', icon: BarChart3 },
  { to: '/accounts', label: 'Social Accounts', icon: Users },
  { to: '/trends', label: 'Trend Explorer', icon: Compass },
  { to: '/auto-research', label: 'Auto Research', icon: Telescope },
  { to: '/ideas', label: 'Content Ideas', icon: Lightbulb },
  { to: '/script-writer', label: 'Script Writer', icon: FileText },
  { to: '/analytics', label: 'Content Analytics', icon: Activity },
  { to: '/audience', label: 'Audience Insights', icon: MessageCircle },
  { to: '/calendar', label: 'Content Calendar', icon: CalendarDays },
  { to: '/creator-coach', label: 'Creator Coach', icon: Sparkles },
  { to: '/notifications', label: 'Reminders', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const workspace = useWorkspace();
  const displayName = workspace.profile.displayName.trim() || 'Creator';
  const avatarText = displayName.slice(0, 1).toUpperCase();

  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark"><Clapperboard size={20} /></div>
        <div><strong>TrendMM</strong><span>CREATOR STUDIO</span></div>
      </div>
      <div className="workspace-pill"><span className="avatar">T</span><span><b>Creator workspace</b><small>Saved on this device</small></span><Tags size={15} /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => 'nav-item ' + (isActive ? 'active' : '')}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            {label === 'Reminders' && workspace.calendar.some((item) => item.status === 'planned') && <i className="nav-dot" />}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={17} /></div><b>Keep building</b><p>Save topics, write scripts and plan upcoming content.</p></div>
        <div className="profile-row"><div className="avatar avatar-user">{avatarText}</div><div><b>{displayName}</b><small>{workspace.profile.niche || 'Local creator profile'}</small></div><Settings size={16} className="muted-icon" /></div>
      </div>
    </aside>
  );
}
