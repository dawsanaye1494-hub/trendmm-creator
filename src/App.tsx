import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import AutoResearchPage from './pages/AutoResearchPage';
import { AccountsPage, AnalyticsPage, AudiencePage, CalendarPage, CoachPage, IdeasPage, NotificationsPage, ScriptPage, SettingsPage, TrendsPage } from './pages/GenericPage';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Overview', '/accounts': 'Social Accounts', '/trends': 'Trend Explorer', '/auto-research': 'Auto Research', '/ideas': 'Content Ideas',
  '/script-writer': 'Script Writer', '/analytics': 'Content Analytics', '/audience': 'Audience Insights',
  '/calendar': 'Content Calendar', '/creator-coach': 'Creator Coach', '/notifications': 'Notifications', '/settings': 'Settings',
};

export default function App() {
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? 'Overview';
  return <div className="app-shell"><Sidebar /><main className="main-area"><Topbar title={title} /><div className="content-area"><Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/accounts" element={<AccountsPage />} />
    <Route path="/trends" element={<TrendsPage />} />
    <Route path="/auto-research" element={<AutoResearchPage />} />
    <Route path="/ideas" element={<IdeasPage />} />
    <Route path="/script-writer" element={<ScriptPage />} />
    <Route path="/analytics" element={<AnalyticsPage />} />
    <Route path="/audience" element={<AudiencePage />} />
    <Route path="/calendar" element={<CalendarPage />} />
    <Route path="/creator-coach" element={<CoachPage />} />
    <Route path="/notifications" element={<NotificationsPage />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes><footer className="app-footer">TrendMM Creator <span>·</span> Myanmar creator intelligence <span>·</span> Local workspace · browser-saved</footer></div></main></div>;
}
