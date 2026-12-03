import { NavLink } from 'react-router-dom';
import {
  Activity, BarChart3, Bell, CalendarDays, Clapperboard, Compass, FileText,
  Lightbulb, MessageCircle, Settings, Sparkles, Users, Video,
} from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Overview', icon: BarChart3 },
  { to: '/accounts', label: 'Social Accounts', icon: Users },
  { to: '/trends', label: 'Trend Explorer', icon: Compass },
  { to: '/ideas', label: 'Content Ideas', icon: Lightbulb },
  { to: '/script-writer', label: 'Script Writer', icon: FileText },
  { to: '/analytics', label: 'Content Analytics', icon: Activity },
  { to: '/audience', label: 'Audience Insights', icon: MessageCircle },
  { to: '/calendar', label: 'Content Calendar', icon: CalendarDays },
  { to: '/creator-coach', label: 'Creator Coach', icon: Sparkles },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark"><Clapperboard size={20} /></div>
        <div><strong>TrendMM</strong><span>CREATOR STUDIO</span></div>
      </div>
      <div className="workspace-pill"><span className="avatar">C</span><span><b>Creator workspace</b><small>Free preview</small></span><Video size={15} /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            {label === 'Notifications' && <i className="nav-dot" />}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={17} /></div><b>Grow your creator journey</b><p>Unlock advanced insights and AI tools.</p><button className="button button-small button-ghost" disabled>Explore plans · Coming soon</button></div><div className="profile-row"><div className="avatar avatar-user">A</div><div><b>Creator Account</b><small>Demo profile</small></div><Settings size={16} className="muted-icon" /></div></div>
    </aside>
  );
}
