import { Bell, ChevronDown, Globe2, Search } from 'lucide-react';

export default function Topbar({ title }: { title: string }) {
  return (
    <header className="topbar">
      <div><div className="breadcrumb">CREATOR WORKSPACE <span>/</span> <b>{title.toUpperCase()}</b></div><h1>{title}</h1></div>
      <div className="top-actions"><button className="icon-button" aria-label="Search"><Search size={18} /></button><button className="language-button"><Globe2 size={16} /> EN <ChevronDown size={14} /></button><button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button><div className="avatar avatar-user">A</div></div>
    </header>
  );
}
