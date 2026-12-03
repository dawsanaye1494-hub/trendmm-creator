import { CalendarDays, FileText, Lightbulb, Tags, Telescope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkspace } from '../lib/workspace';

function SummaryCard({ title, value, description, icon: Icon }: {
  title: string;
  value: number;
  description: string;
  icon: typeof CalendarDays;
}) {
  return (
    <div className="metric-card">
      <div className="metric-top"><span>{title}</span><div className="metric-icon"><Icon size={18} /></div></div>
      <div className="metric-value">{value}</div>
      <div className="metric-delta"><span>{description}</span></div>
    </div>
  );
}

export default function Dashboard() {
  const workspace = useWorkspace();
  const upcoming = [...workspace.calendar]
    .filter((item) => item.status === 'planned' || item.status === 'draft')
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
    .slice(0, 4);
  const recentIdeas = [...workspace.ideas]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);
  const displayName = workspace.profile.displayName.trim() || 'Creator';

  return (
    <div className="page-stack">
      <div className="notice-box">
        <b>Your workspace is ready.</b>
        <p>Your ideas, scripts, saved topics and calendar entries are stored in this browser. They are not yet synced to another device or linked to social accounts.</p>
      </div>

      <section className="welcome-row">
        <div>
          <div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase()}</div>
          <h2>Welcome, {displayName} <span>✦</span></h2>
          <p>Plan your next Myanmar or English creator content from one place.</p>
        </div>
        <Link className="button button-primary" to="/ideas"><Lightbulb size={17} /> Create an idea</Link>
      </section>

      <div className="metric-grid">
        <SummaryCard title="Tracked topics" value={workspace.topics.length} description="Topics saved for research" icon={Tags} />
        <SummaryCard title="Content ideas" value={workspace.ideas.length} description="Ideas in your workspace" icon={Lightbulb} />
        <SummaryCard title="Script drafts" value={workspace.drafts.length} description="Scripts saved on this device" icon={FileText} />
        <SummaryCard title="Planned posts" value={upcoming.length} description="Upcoming items in your calendar" icon={CalendarDays} />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <div><h3>Recent content ideas</h3><p>Your latest saved ideas</p></div>
            <Link className="text-link" to="/ideas">Manage ideas ↗</Link>
          </div>
          {recentIdeas.length === 0 ? (
            <div className="empty-state compact-empty"><Lightbulb size={25} /><h3>No ideas saved yet</h3><p>Create a content idea to start building your plan.</p><Link className="button button-secondary" to="/ideas">Create your first idea</Link></div>
          ) : (
            <div className="topic-list">
              {recentIdeas.map((idea) => (
                <div className="topic-row" key={idea.id}>
                  <div className="topic-rank"><Lightbulb size={15} /></div>
                  <div className="topic-main"><b>{idea.title}</b><small>{idea.platform} · {idea.format} · {idea.language.toUpperCase()}</small></div>
                  <span className="soft-pill">{idea.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header"><div><h3>Upcoming content</h3><p>Your next planned publishing slots</p></div><Link className="text-link" to="/calendar">Open calendar ↗</Link></div>
          {upcoming.length === 0 ? (
            <div className="empty-state compact-empty"><CalendarDays size={25} /><h3>Nothing scheduled</h3><p>Add a planned video or post to your calendar.</p><Link className="button button-secondary" to="/calendar">Plan content</Link></div>
          ) : (
            <div className="topic-list">
              {upcoming.map((item) => (
                <div className="topic-row" key={item.id}>
                  <div className="topic-rank"><CalendarDays size={15} /></div>
                  <div className="topic-main"><b>{item.title}</b><small>{new Date(item.scheduledAt).toLocaleString()} · {item.platform}</small></div>
                  <span className="soft-pill">{item.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-header"><div><h3>Build your content workflow</h3><p>These tools now save real work in your browser workspace.</p></div></div>
        <div className="quick-links">
          <Link to="/auto-research"><Telescope size={17} /><span><b>Auto research</b><small>Search web, Facebook, YouTube and TikTok public pages</small></span></Link>
          <Link to="/trends"><Tags size={17} /><span><b>Explore videos</b><small>Check YouTube popularity and track topics</small></span></Link>
          <Link to="/ideas"><Lightbulb size={17} /><span><b>Save content ideas</b><small>Organize topics, formats and hooks</small></span></Link>
          <Link to="/script-writer"><FileText size={17} /><span><b>Write a script</b><small>Create a structured starter and save drafts</small></span></Link>
          <Link to="/calendar"><CalendarDays size={17} /><span><b>Plan publishing</b><small>Schedule and track your content plan</small></span></Link>
        </div>
      </section>
    </div>
  );
}
