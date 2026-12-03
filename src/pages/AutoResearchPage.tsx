import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Globe2, Music2, Search, Youtube, AlertCircle, ExternalLink, Clock3, BookmarkCheck, Trash2 } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { createId, updateWorkspace, useWorkspace } from '../lib/workspace';
import type { ResearchSourceKey, ResearchSourceReport, SavedResearchReport } from '../lib/workspace';

type ResearchResponse = {
  query: string;
  region: 'MM' | 'GLOBAL';
  timeRange: 'day' | 'week' | 'month' | 'year' | 'any';
  researchedAt: string;
  totalResults: number;
  totalCredits: number;
  searches: ResearchSourceReport[];
  coverageNote: string;
  sourceNote: string;
};

const sourceOptions: Array<{
  id: ResearchSourceKey;
  label: string;
  description: string;
  icon: typeof Globe2;
}> = [
  { id: 'web', label: 'Internet', description: 'News, blogs, articles and public websites', icon: Globe2 },
  { id: 'youtube', label: 'YouTube', description: 'Publicly indexed videos and channels', icon: Youtube },
  { id: 'facebook', label: 'Facebook', description: 'Publicly indexed Pages and posts', icon: Facebook },
  { id: 'tiktok', label: 'TikTok', description: 'Publicly indexed videos and creator pages', icon: Music2 },
];

const rangeLabels: Record<ResearchResponse['timeRange'], string> = {
  day: 'Past 24 hours',
  week: 'Past 7 days',
  month: 'Past 30 days',
  year: 'Past year',
  any: 'Any time',
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function domainFromUrl(value: string) {
  try {
    return new URL(value).hostname.replace(/^www\./, '');
  } catch {
    return value;
  }
}

export default function AutoResearchPage() {
  const workspace = useWorkspace();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<'MM' | 'GLOBAL'>('MM');
  const [timeRange, setTimeRange] = useState<ResearchResponse['timeRange']>('week');
  const [sources, setSources] = useState<ResearchSourceKey[]>(['web', 'youtube', 'facebook', 'tiktok']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [latestReport, setLatestReport] = useState<SavedResearchReport | null>(null);

  function toggleSource(source: ResearchSourceKey) {
    setSources((current) => current.includes(source)
      ? current.filter((item) => item !== source)
      : [...current, source]);
  }

  async function runResearch() {
    const cleanQuery = query.trim();
    if (cleanQuery.length < 2) {
      setError('Enter a topic or question with at least 2 characters.');
      return;
    }
    if (sources.length === 0) {
      setError('Select at least one source to research.');
      return;
    }
    if (!supabase || !isSupabaseConfigured) {
      setError('Connect and configure the Supabase backend first. Follow the setup steps below.');
      return;
    }

    setLoading(true);
    setError('');
    setLatestReport(null);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke('auto-research', {
        body: { query: cleanQuery, region, timeRange, sources },
      });
      if (invokeError) throw new Error(invokeError.message || 'The Auto Research service could not be reached.');
      if (!data || !Array.isArray((data as ResearchResponse).searches)) {
        throw new Error((data as { error?: string } | null)?.error || 'The research service returned an unexpected response.');
      }

      const response = data as ResearchResponse;
      const report: SavedResearchReport = { ...response, id: createId() };
      setLatestReport(report);
      updateWorkspace((current) => ({
        ...current,
        researchReports: [report, ...current.researchReports].slice(0, 20),
      }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Research failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function deleteReport(id: string) {
    updateWorkspace((current) => ({
      ...current,
      researchReports: current.researchReports.filter((report) => report.id !== id),
    }));
    if (latestReport?.id === id) setLatestReport(null);
  }

  function showReport(report: SavedResearchReport) {
    setLatestReport(report);
    setQuery(report.query);
    setRegion(report.region);
    setTimeRange(report.timeRange);
  }

  const configured = Boolean(isSupabaseConfigured && supabase);

  return (
    <div className="page-stack">
      <div className="notice-box">
        <b>Public-source research, across four search lanes.</b>
        <p>Search the open internet and public pages indexed from YouTube, Facebook and TikTok. Reports show links and excerpts so you can check the original sources. Search indexes are incomplete and do not include private accounts, private groups or every post.</p>
      </div>

      <div className="page-intro">
        <h2>Auto Research</h2>
        <p>Enter a topic once and collect recent public results from the sources you select.</p>
      </div>

      <section className="panel auto-research-form">
        <div className="panel-header">
          <div><h3>Research topic</h3><p>Example: Myanmar smartphone prices, AI tools for creators, local food trends</p></div>
          <span className="soft-pill">4 search lanes</span>
        </div>
        <label className="field-label">Topic or question
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter' && !loading) void runResearch(); }}
            placeholder="What do you want to research?"
            maxLength={200}
          />
        </label>
        <div className="form-grid">
          <label>Research region
            <select value={region} onChange={(event) => setRegion(event.target.value as 'MM' | 'GLOBAL')}>
              <option value="MM">Myanmar-focused</option>
              <option value="GLOBAL">Global</option>
            </select>
          </label>
          <label>Publication period
            <select value={timeRange} onChange={(event) => setTimeRange(event.target.value as ResearchResponse['timeRange'])}>
              <option value="day">Past 24 hours</option>
              <option value="week">Past 7 days</option>
              <option value="month">Past 30 days</option>
              <option value="year">Past year</option>
              <option value="any">Any time</option>
            </select>
          </label>
        </div>
        <div className="research-source-heading"><b>Search sources</b><span>Select one or more</span></div>
        <div className="research-source-grid">
          {sourceOptions.map(({ id, label, description, icon: Icon }) => (
            <label className={`research-source-option ${sources.includes(id) ? 'selected' : ''}`} key={id}>
              <input type="checkbox" checked={sources.includes(id)} onChange={() => toggleSource(id)} />
              <Icon size={18} />
              <span><b>{label}</b><small>{description}</small></span>
            </label>
          ))}
        </div>
        <div className="research-run-row">
          <button className="button button-primary" onClick={() => void runResearch()} disabled={loading || !configured}>
            <Search size={16} /> {loading ? 'Researching public sources…' : 'Start auto research'}
          </button>
          <span className="muted-text">One basic search credit per selected source; all four lanes use four credits.</span>
        </div>
        {!configured && (
          <div className="research-setup">
            <b>Backend setup required before searches can run</b>
            <p>The search-provider key must stay on a server, not inside this public website. Configure Supabase and the Tavily secret using the steps below.</p>
            <ol>
              <li>Create a Supabase project and add its URL and public anon key to the GitHub Pages build environment as <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</li>
              <li>Apply the migration <code>202612030002_research_rate_limits.sql</code>.</li>
              <li>Set the server-side secret <code>TAVILY_API_KEY</code> in Supabase Edge Function secrets.</li>
              <li>Deploy the <code>auto-research</code> Edge Function.</li>
            </ol>
            <div className="backup-actions">
              <a className="button button-secondary" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">Supabase dashboard <ExternalLink size={13} /></a>
              <a className="button button-secondary" href="https://app.tavily.com/home" target="_blank" rel="noreferrer">Tavily API key <ExternalLink size={13} /></a>
            </div>
          </div>
        )}
        {error && <div className="inline-error"><AlertCircle size={16} /> {error}</div>}
      </section>

      {loading && <div className="panel research-loading"><div className="research-loader" /><div><b>Searching selected sources</b><p>Collecting public pages and checking their snippets and dates.</p></div></div>}

      {latestReport && (
        <section className="panel research-report">
          <div className="panel-header">
            <div><h3>Research results: {latestReport.query}</h3><p>{formatDate(latestReport.researchedAt)} · {latestReport.region === 'MM' ? 'Myanmar' : 'Global'} · {rangeLabels[latestReport.timeRange]}</p></div>
            <span className="soft-pill">{latestReport.totalResults} results{latestReport.totalCredits ? ` · ${latestReport.totalCredits} credits` : ''}</span>
          </div>
          {latestReport.searches.map((search) => {
            const icon = sourceOptions.find((option) => option.id === search.source)?.icon ?? Globe2;
            const SourceIcon = icon;
            return (
              <div className="research-lane" key={search.source}>
                <div className="research-lane-heading"><SourceIcon size={18} /><h4>{search.label}</h4><span>{search.resultCount} found</span></div>
                {search.error && <div className="inline-error"><AlertCircle size={14} /> {search.error}</div>}
                {search.answer && <div className="research-answer"><b>Search summary</b><p>{search.answer}</p></div>}
                {search.results.length === 0 && !search.error && <p className="muted-text">No indexed public results were returned for this source.</p>}
                {search.results.map((result, index) => (
                  <article className="research-result" key={result.url}>
                    <div className="research-result-top"><span>{domainFromUrl(result.url)}</span>{result.score !== null && <small>Relevance {Math.round(result.score * 100)}%</small>}</div>
                    <a href={result.url} target="_blank" rel="noreferrer">{result.title} <ExternalLink size={12} /></a>
                    <p>{result.content}</p>
                    <div className="research-result-date"><Clock3 size={12} /> {result.publishedAt ? `Published ${formatDate(result.publishedAt)}` : 'Publication date not provided by search index'} · Result {index + 1}</div>
                  </article>
                ))}
              </div>
            );
          })}
          <div className="research-coverage-note">{latestReport.coverageNote} {latestReport.sourceNote}</div>
        </section>
      )}

      <section className="panel">
        <div className="panel-header"><div><h3>Saved research reports</h3><p>Saved automatically in this browser when a research run completes.</p></div><span className="soft-pill">{workspace.researchReports.length} saved</span></div>
        {workspace.researchReports.length === 0 ? (
          <div className="empty-state compact-empty"><BookmarkCheck size={25} /><h3>No saved research yet</h3><p>Your completed research sessions will appear here.</p></div>
        ) : (
          <div className="saved-topic-list">
            {workspace.researchReports.map((report) => (
              <div className="saved-topic-row" key={report.id}>
                <BookmarkCheck size={17} />
                <div><b>{report.query}</b><small>{formatDate(report.researchedAt)} · {report.totalResults} results · {report.region === 'MM' ? 'Myanmar' : 'Global'}</small></div>
                <button className="button button-secondary button-small" onClick={() => showReport(report)}>Open</button>
                <button className="icon-button" aria-label="Delete research report" onClick={() => deleteReport(report.id)}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
