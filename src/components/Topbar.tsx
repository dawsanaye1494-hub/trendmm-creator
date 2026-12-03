import { Bell, Search, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkspace } from '../lib/workspace';

export default function Topbar({ title }: { title: string }) {
  const workspace = useWorkspace();
  const hasReminders = workspace.calendar.some((item) => item.status === 'planned');

  return (
    <header className="topbar">
      <div><div className="breadcrumb">CREATOR WORKSPACE <span>/</span> <b>{title.toUpperCase()}</b></div><h1>{title}</h1></div>
      <div className="top-actions">
        <Link className="icon-button" to="/trends" aria-label="Open trend research"><Search size={18} /></Link>
        <Link className="language-button" to="/settings"><Settings size={16} /> Settings</Link>
        <Link className="icon-button notification-button" to="/notifications" aria-label="Open reminders"><Bell size={18} />{hasReminders && <i />}</Link>
      </div>
    </header>
  );
}
