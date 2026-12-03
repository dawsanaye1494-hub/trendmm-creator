import { useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  AlertCircle, BookmarkPlus, CalendarDays, CheckCircle2, Copy, Download, ExternalLink,
  Facebook, FileText, Instagram, KeyRound, Lightbulb, Plus, Save, Search, Sparkles,
  Tags, Trash2, Upload, Youtube,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  clearWorkspace, createId, importWorkspaceJson, updateWorkspace, useWorkspace,
} from '../lib/workspace';
import type {
  CalendarStatus, ContentDraft, ContentIdea, ContentLanguage, ContentStatus,
} from '../lib/workspace';
import {
  fetchMyanmarPopularVideos, formatCount, getSessionYouTubeKey, saveSessionYouTubeKey,
} from '../lib/youtube';
import type { PopularYouTubeVideo } from '../lib/youtube';

const platformNames = ['YouTube', 'Facebook', 'TikTok', 'Instagram'];
const contentPlatforms = ['YouTube Shorts', 'YouTube', 'TikTok', 'Facebook', 'Instagram Reels'];
const languageNames: Array<{ value: ContentLanguage; label: string }> = [
  { value: 'my', label: 'Myanmar' },
  { value: 'en', label: 'English' },
  { value: 'both', label: 'Bilingual' },
];

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function localDateTime(value: Date) {
  const offset = value.getTimezoneOffset();
  return new Date(value.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

export function AccountsPage() {
  const descriptions: Record<string, string> = {
    YouTube: 'Public popularity research is available with a restricted YouTube Data API key. Private channel analytics still needs OAuth.',
    Facebook: 'Page insights require a Meta app, approved permissions and a secure server-side connection.',
    TikTok: 'Creator profile and video access require TikTok app approval and an authorized account.',
    Instagram: 'Insights require an eligible professional account and approved Instagram API permissions.',
  };
  const icons = [<Youtube key="youtube" />, <Facebook key="facebook" />, <span key="tiktok">♪</span>, <Instagram key="instagram" />];

  return (
    <div className="page-stack">
      <div className="notice-box"><b>Social accounts are not connected yet.</b><p>This version does not claim to read your private account analytics. You can research public YouTube popularity from Trend Explorer, but private channel data and the other platforms still require their official OAuth integrations.</p></div>
      <div className="page-intro"><h2>Connect your creator accounts</h2><p>Only connect accounts that you own or are authorized to manage.</p></div>
      <div className="integration-grid">
        {platformNames.map((name, index) => (
          <div className="panel integration-card" key={name}>
            <div className={`integration-logo logo-${name.toLowerCase()}`}>{icons[index]}</div>
            <span className="status-chip"><i /> Not connected</span>
            <h3>{name}</h3>
            <p>{descriptions[name]}</p>
            {name === 'YouTube' ? <Link className="button button-secondary" to="/settings">Configure public research key <ExternalLink size={14} /></Link> : <span className="muted-text">Official integration not configured</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendsPage() {
  const workspace = useWorkspace();
  const [apiKey] = useState(() => getSessionYouTubeKey());
  const [videos, setVideos] = useState<PopularYouTubeVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadedAt, setLoadedAt] = useState('');
  const [filter, setFilter] = useState('');
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('General');

  const visibleVideos = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter((video) => `${video.title} ${video.channelTitle} ${video.description}`.toLowerCase().includes(q));
  }, [filter, videos]);

  async function loadPopularVideos() {
    setError('');
    if (!apiKey.trim()) {
      setError('Add your YouTube Data API key in Settings first.');
      return;
    }
    saveSessionYouTubeKey(apiKey);
    setLoading(true);
    try {
      const result = await fetchMyanmarPopularVideos(apiKey.trim());
      setVideos(result);
      setLoadedAt(new Date().toLocaleString());
      if (result.length === 0) setError('YouTube returned no videos for the Myanmar region.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load YouTube data.');
    } finally {
      setLoading(false);
    }
  }

  function trackTopic() {
    const keyword = topic.trim();
    if (!keyword) return;
    if (workspace.topics.some((item) => item.keyword.toLowerCase() === keyword.toLowerCase())) {
      setError('This topic is already in your tracked list.');
      return;
    }
    updateWorkspace((current) => ({
      ...current,
      topics: [{ id: createId(), keyword, category, language: 'my', createdAt: new Date().toISOString() }, ...current.topics],
    }));
    setTopic('');
    setError('');
  }

  function removeTopic(id: string) {
    updateWorkspace((current) => ({ ...current, topics: current.topics.filter((item) => item.id !== id) }));
  }

  return (
    <div className="page-stack">
      <div className="notice-box"><b>Live source: YouTube public popularity chart.</b><p>This is a list of popular public videos returned by YouTube for region MM. It is not a complete Myanmar social-media trend ranking and does not show your private channel analytics. The feed requires your own API key.</p></div>

      <section className="panel">
        <div className="panel-header"><div><h3>Explore popular YouTube videos in Myanmar</h3><p>Loads up to 25 videos from YouTube's public most-popular chart for region MM.</p></div><span className="soft-pill">YouTube Data API v3</span></div>
        <div className="trend-search-row">
          <label className="search-box"><Search size={17} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter returned videos by title or channel..." /></label>
          <button className="button button-primary" onClick={loadPopularVideos} disabled={loading}>{loading ? 'Loading…' : 'Load Myanmar popular videos'}</button>
        </div>
        {error && <div className="inline-error"><AlertCircle size={16} /> {error}</div>}
        {loadedAt && <p className="muted-text">Retrieved {loadedAt}. Results are live from YouTube; counts can change.</p>}
        {videos.length === 0 && !loading ? (
          <div className="empty-state compact-empty"><Youtube size={27} /><h3>No live videos loaded</h3><p>Save a restricted API key in Settings, then load the Myanmar chart.</p><Link to="/settings" className="button button-secondary">Open Settings</Link></div>
        ) : (
          <div className="youtube-video-list">
            {visibleVideos.map((video, index) => (
              <article className="youtube-video-row" key={video.id}>
                <span className="video-rank">#{index + 1}</span>
                {video.thumbnailUrl && <img src={video.thumbnailUrl} alt="" loading="lazy" />}
                <div className="youtube-video-main">
                  <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">{video.title} <ExternalLink size={12} /></a>
                  <small>{video.channelTitle} · {dateLabel(video.publishedAt)}</small>
                  <span>{formatCount(video.viewCount)} views · {formatCount(video.likeCount)} likes · {formatCount(video.commentCount)} comments</span>
                </div>
              </article>
            ))}
            {visibleVideos.length === 0 && <p className="muted-text">No videos match your filter.</p>}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-header"><div><h3>Track your own topics</h3><p>Save keywords you want to research and turn into content.</p></div><span className="soft-pill">{workspace.topics.length} saved</span></div>
        <div className="form-grid">
          <label>Topic or keyword<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="ဥပမာ - နည်းပညာ၊ ခရီးသွား..." /></label>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>General</option><option>Technology</option><option>Education</option><option>Food</option><option>Entertainment</option><option>Lifestyle</option><option>Business</option></select></label>
        </div>
        <div className="editor-actions">
          <a className="button button-secondary" href={`https://trends.google.com/trends/explore?geo=MM&q=${encodeURIComponent(topic || 'Myanmar')}`} target="_blank" rel="noreferrer">Research in Google Trends <ExternalLink size={14} /></a>
          <button className="button button-primary" onClick={trackTopic}><BookmarkPlus size={15} /> Save topic</button>
        </div>
        <div className="saved-topic-list">
          {workspace.topics.length === 0 ? <p className="muted-text">You have not saved any topics yet.</p> : workspace.topics.map((item) => (
            <div className="saved-topic-row" key={item.id}><Tags size={16} /><div><b>{item.keyword}</b><small>{item.category} · Saved {dateLabel(item.createdAt)}</small></div><button className="icon-button" aria-label={`Remove ${item.keyword}`} onClick={() => removeTopic(item.id)}><Trash2 size={15} /></button></div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function IdeasPage() {
  const workspace = useWorkspace();
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('YouTube Shorts');
  const [language, setLanguage] = useState<ContentLanguage>('my');
  const [format, setFormat] = useState('Short video');
  const [message, setMessage] = useState('');

  function generateIdeas() {
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setMessage('Enter a topic first.');
      return;
    }

    const titles = language === 'en'
      ? [
          `5 things creators should know about ${cleanTopic}`,
          `Common questions people ask about ${cleanTopic}`,
          `Beginner mistakes to avoid with ${cleanTopic}`,
        ]
      : [
          `${cleanTopic} နဲ့ပတ်သက်ပြီး သိထားသင့်တဲ့ အချက် ၅ ချက်`,
          `${cleanTopic} အကြောင်း မေးလေ့ရှိတဲ့ မေးခွန်း ၃ ခု`,
          `${cleanTopic} စတင်သူတွေ ရှောင်သင့်တဲ့ အမှားများ`,
        ];
    const now = new Date().toISOString();
    const created: ContentIdea[] = titles.map((title) => ({
      id: createId(),
      title,
      topic: cleanTopic,
      description: language === 'en'
        ? `Explain ${cleanTopic} clearly, add a practical example, and finish with one useful takeaway.`
        : `${cleanTopic} ကို ရိုးရှင်းတဲ့ ဥပမာနဲ့ ရှင်းပြပြီး အသုံးဝင်တဲ့ အကြံပြုချက်တစ်ခုနဲ့ အဆုံးသတ်ပါ။`,
      platform,
      language,
      format,
      hook: language === 'en'
        ? `Before you decide about ${cleanTopic}, watch these points.`
        : `${cleanTopic} နဲ့ပတ်သက်ပြီး မဆုံးဖြတ်ခင် ဒီအချက်တွေကို ကြည့်ပါ။`,
      hashtags: [cleanTopic.replace(/\s+/g, ''), 'MyanmarCreator'],
      status: 'saved',
      createdAt: now,
      updatedAt: now,
    }));
    updateWorkspace((current) => ({ ...current, ideas: [...created, ...current.ideas] }));
    setMessage(`Saved ${created.length} starter ideas. These are template-based suggestions, not AI-generated research.`);
  }

  function updateStatus(id: string, status: ContentStatus) {
    updateWorkspace((current) => ({
      ...current,
      ideas: current.ideas.map((idea) => idea.id === id ? { ...idea, status, updatedAt: new Date().toISOString() } : idea),
    }));
  }

  function removeIdea(id: string) {
    updateWorkspace((current) => ({ ...current, ideas: current.ideas.filter((idea) => idea.id !== id) }));
  }

  return (
    <div className="page-stack">
      <div className="notice-box"><b>Template-based idea starter.</b><p>This tool creates editable starting points from your topic. It does not call an AI model or claim to predict what will trend.</p></div>
      <div className="page-intro"><h2>Plan content ideas</h2><p>Create, save, edit the status and turn ideas into script drafts.</p></div>
      <div className="panel generator-panel">
        <div className="section-heading"><div className="ai-icon"><Sparkles size={18} /></div><div><h3>Idea starter</h3><p>Choose a topic and create three editable formats.</p></div></div>
        <div className="form-grid">
          <label>Topic or keyword<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="What do you want to make content about?" /></label>
          <label>Platform<select value={platform} onChange={(event) => setPlatform(event.target.value)}>{contentPlatforms.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Language<select value={language} onChange={(event) => setLanguage(event.target.value as ContentLanguage)}>{languageNames.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
          <label>Content format<select value={format} onChange={(event) => setFormat(event.target.value)}><option>Short video</option><option>Long-form video</option><option>Carousel</option><option>Single post</option><option>Live stream</option></select></label>
        </div>
        <button className="button button-primary" onClick={generateIdeas}><Plus size={16} /> Create 3 idea starters</button>
        {message && <p className="muted-text" role="status">{message}</p>}
      </div>
      <section className="panel">
        <div className="panel-header"><div><h3>Your saved ideas</h3><p>Stored in this browser workspace</p></div><span className="soft-pill">{workspace.ideas.length} ideas</span></div>
        {workspace.ideas.length === 0 ? <div className="empty-state compact-empty"><Lightbulb size={25} /><h3>No ideas yet</h3><p>Create starter ideas above or save your own topics from Trend Explorer.</p></div> : (
          <div className="saved-item-list">
            {workspace.ideas.map((idea) => (
              <article className="saved-content-card" key={idea.id}>
                <div className="saved-content-heading"><span className="topic-rank"><Lightbulb size={15} /></span><div><h3>{idea.title}</h3><small>{idea.topic} · {idea.platform} · {idea.format}</small></div><span className="soft-pill">{idea.status}</span></div>
                <p>{idea.description}</p><div className="hook-note"><b>Hook:</b> {idea.hook}</div>
                <div className="saved-content-actions">
                  <Link className="button button-secondary button-small" to={`/script-writer?topic=${encodeURIComponent(idea.topic)}&title=${encodeURIComponent(idea.title)}`}><FileText size={13} /> Write script</Link>
                  <button className="button button-secondary button-small" onClick={() => navigator.clipboard?.writeText(`${idea.title}\n\n${idea.description}\n\nHook: ${idea.hook}`)}><Copy size={13} /> Copy</button>
                  <select aria-label={`Status for ${idea.title}`} value={idea.status} onChange={(event) => updateStatus(idea.id, event.target.value as ContentStatus)}><option value="saved">Saved</option><option value="drafted">Drafted</option><option value="archived">Archived</option></select>
                  <button className="icon-button" aria-label="Delete idea" onClick={() => removeIdea(idea.id)}><Trash2 size={15} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function buildScript(topic: string, title: string, language: ContentLanguage, duration: string) {
  const subject = topic.trim() || 'your topic';
  const headline = title.trim() || `Video about ${subject}`;
  if (language === 'en') {
    return `TITLE: ${headline}\nTOPIC: ${subject}\nTARGET LENGTH: ${duration}\n\n[HOOK · FIRST 3–5 SECONDS]\nStart with a clear question or surprising fact about ${subject}.\n\n[INTRODUCTION]\nTell viewers what they will learn and why it matters.\n\n[MAIN POINT 1]\nExplain the first important point. Add a specific example.\n\n[MAIN POINT 2]\nExplain the second point. Compare options or show a practical step.\n\n[MAIN POINT 3]\nShare one mistake to avoid or one useful tip.\n\n[CALL TO ACTION]\nAsk viewers to comment with their experience, then invite them to follow for the next video.\n\n[EDITOR NOTES]\nAdd a visual example, on-screen keywords, and supporting footage for each main point.`;
  }
  if (language === 'both') {
    return `TITLE: ${headline}\nTOPIC: ${subject}\nTARGET LENGTH: ${duration}\n\n[HOOK · စစချင်း ၃–၅ စက္ကန့်]\n${subject} နဲ့ပတ်သက်ပြီး သိထားသင့်တဲ့ အချက်တစ်ခုကို မေးခွန်းနဲ့ စတင်ပါ။\n\n[INTRODUCTION]\nဒီဗီဒီယိုမှာ ဘာတွေသိရမလဲဆိုတာ မြန်မာ/English နှစ်မျိုးနဲ့ အတိုချုံးပြောပါ။\n\n[MAIN POINT 1]\nပထမအချက်ကို ရှင်းပြပြီး real example တစ်ခုထည့်ပါ။\n\n[MAIN POINT 2]\nဒုတိယအချက်ကို နှိုင်းယှဉ်ချက် သို့မဟုတ် လက်တွေ့လုပ်ဆောင်ပုံနဲ့ ရှင်းပြပါ။\n\n[MAIN POINT 3]\nရှောင်သင့်တဲ့ mistake တစ်ခုနဲ့ အသုံးဝင်တဲ့ tip တစ်ခု ပြောပါ။\n\n[CALL TO ACTION]\nသင့်အတွေ့အကြုံကို comment ရေးဖို့ ဖိတ်ခေါ်ပြီး နောက်ဗီဒီယိုအတွက် follow လုပ်ခိုင်းပါ။\n\n[EDITOR NOTES]\nUse on-screen keywords, examples and supporting footage.`;
  }
  return `ခေါင်းစဉ်: ${headline}\nအကြောင်းအရာ: ${subject}\nကြာချိန်: ${duration}\n\n[HOOK · ပထမ ၃–၅ စက္ကန့်]\n${subject} နဲ့ပတ်သက်ပြီး လူအများ မသိသေးတဲ့ အချက်တစ်ခုကို မေးခွန်းနဲ့ စတင်ပါ။\n\n[မိတ်ဆက်]\nဒီဗီဒီယိုမှာ ဘာတွေသိရမလဲ၊ ဘာကြောင့် အသုံးဝင်မလဲဆိုတာ အတိုချုံးပြောပါ။\n\n[အဓိကအချက် ၁]\nပထမအချက်ကို ရှင်းပြပါ။ နားလည်လွယ်တဲ့ ဥပမာတစ်ခု ထည့်ပါ။\n\n[အဓိကအချက် ၂]\nဒုတိယအချက်ကို နှိုင်းယှဉ်ချက် သို့မဟုတ် လက်တွေ့လုပ်ဆောင်ပုံနဲ့ ရှင်းပြပါ။\n\n[အဓိကအချက် ၃]\nရှောင်သင့်တဲ့ အမှားတစ်ခုနဲ့ အသုံးဝင်တဲ့ အကြံပြုချက်တစ်ခု ပြောပါ။\n\n[အဆုံးသတ် / CTA]\nသင့်အမြင်ကို comment ရေးဖို့ ဖိတ်ခေါ်ပြီး နောက်ဗီဒီယိုတွေအတွက် follow လုပ်ခိုင်းပါ။\n\n[တည်းဖြတ်ရန် မှတ်ချက်]\nအဓိကအချက်တစ်ခုစီမှာ စာတန်းတို၊ ပုံဥပမာနဲ့ သက်ဆိုင်ရာ footage ထည့်ပါ။`;
}

export function ScriptPage() {
  const workspace = useWorkspace();
  const [params] = useSearchParams();
  const [topic, setTopic] = useState(() => params.get('topic') ?? '');
  const [title, setTitle] = useState(() => params.get('title') ?? '');
  const [platform, setPlatform] = useState('YouTube Shorts');
  const [language, setLanguage] = useState<ContentLanguage>('my');
  const [duration, setDuration] = useState('45–60 seconds');
  const [body, setBody] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  function generate() {
    if (!topic.trim()) {
      setMessage('Enter a topic before creating a script.');
      return;
    }
    setBody(buildScript(topic, title, language, duration));
    setMessage('A structured editable starter was created. Review it and add your own facts and examples.');
  }

  function saveDraft() {
    if (!body.trim()) {
      setMessage('Create or write a script before saving.');
      return;
    }
    const now = new Date().toISOString();
    const savedTitle = title.trim() || (topic.trim() ? `Video about ${topic.trim()}` : 'Untitled script');
    if (selectedId) {
      updateWorkspace((current) => ({
        ...current,
        drafts: current.drafts.map((draft) => draft.id === selectedId
          ? { ...draft, title: savedTitle, topic, platform, language, duration, body, updatedAt: now }
          : draft),
      }));
      setMessage('Draft updated.');
    } else {
      const draft: ContentDraft = {
        id: createId(), title: savedTitle, topic, platform, language, duration, body,
        status: 'draft', createdAt: now, updatedAt: now,
      };
      updateWorkspace((current) => ({ ...current, drafts: [draft, ...current.drafts] }));
      setSelectedId(draft.id);
      setMessage('Draft saved in this browser workspace.');
    }
  }

  function openDraft(draft: ContentDraft) {
    setSelectedId(draft.id);
    setTitle(draft.title);
    setTopic(draft.topic);
    setPlatform(draft.platform);
    setLanguage(draft.language);
    setDuration(draft.duration);
    setBody(draft.body);
    setMessage('Draft opened for editing.');
  }

  function deleteDraft(id: string) {
    updateWorkspace((current) => ({ ...current, drafts: current.drafts.filter((draft) => draft.id !== id) }));
    if (selectedId === id) {
      setSelectedId(null);
      setBody('');
      setTitle('');
      setTopic('');
    }
  }

  function downloadScript() {
    if (!body.trim()) return;
    const blob = new Blob([`${title || topic || 'TrendMM script'}\n\n${body}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${(title || topic || 'trendmm-script').replace(/[^\p{L}\p{N}-]+/gu, '-').slice(0, 60)}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-stack">
      <div className="notice-box"><b>Script template builder.</b><p>The app creates a structured Myanmar, English or bilingual outline locally. It is not connected to an AI model yet, so review facts and fill in your own examples.</p></div>
      <div className="page-intro"><h2>Script writer</h2><p>Create an outline, edit the script, then save or export it.</p></div>
      <div className="two-column">
        <div className="panel">
          <h3>Script settings</h3>
          <label className="field-label">Topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Enter your video topic" /></label>
          <label className="field-label">Video title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Working title" /></label>
          <label className="field-label">Platform<select value={platform} onChange={(event) => setPlatform(event.target.value)}>{contentPlatforms.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="field-label">Language<select value={language} onChange={(event) => setLanguage(event.target.value as ContentLanguage)}>{languageNames.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
          <label className="field-label">Video duration<select value={duration} onChange={(event) => setDuration(event.target.value)}><option>30–45 seconds</option><option>45–60 seconds</option><option>1–3 minutes</option><option>5–10 minutes</option></select></label>
          <button className="button button-primary full-button" onClick={generate}><Sparkles size={15} /> Create script outline</button>
        </div>
        <div className="panel">
          <div className="panel-header"><div><h3>Script editor</h3><p>{selectedId ? 'Editing a saved draft' : 'New unsaved script'}</p></div><span className="demo-tag">Editable</span></div>
          <textarea className="script-editor" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Create a script outline or start writing here..." />
          <div className="editor-actions">
            <button className="button button-secondary" onClick={() => navigator.clipboard?.writeText(body)} disabled={!body.trim()}><Copy size={14} /> Copy</button>
            <button className="button button-secondary" onClick={downloadScript} disabled={!body.trim()}><Download size={14} /> .txt</button>
            <button className="button button-primary" onClick={saveDraft} disabled={!body.trim()}><Save size={14} /> Save draft</button>
          </div>
          {message && <p className="muted-text" role="status">{message}</p>}
        </div>
      </div>
      <section className="panel">
        <div className="panel-header"><div><h3>Saved script drafts</h3><p>Open and continue editing any draft</p></div><span className="soft-pill">{workspace.drafts.length} drafts</span></div>
        {workspace.drafts.length === 0 ? <p className="muted-text">No script drafts saved yet.</p> : <div className="saved-topic-list">
          {workspace.drafts.map((draft) => (
            <div className="saved-topic-row" key={draft.id}>
              <FileText size={17} /><div><b>{draft.title}</b><small>{draft.platform} · {draft.language.toUpperCase()} · Updated {dateLabel(draft.updatedAt)}</small></div>
              <button className="button button-secondary button-small" onClick={() => openDraft(draft)}>Open</button>
              <button className="icon-button" aria-label="Delete script draft" onClick={() => deleteDraft(draft.id)}><Trash2 size={15} /></button>
            </div>
          ))}
        </div>}
      </section>
    </div>
  );
}

export function AnalyticsPage() {
  return (
    <div className="page-stack">
      <div className="notice-box"><b>No sample analytics are shown.</b><p>Views, watch time, revenue and engagement must come from an authorized platform account. These integrations are not connected in this release.</p></div>
      <div className="page-intro"><h2>Content analytics</h2><p>Review your own channel and post performance once authorized account connections are available.</p></div>
      <div className="panel empty-state"><FileText size={28} /><h3>Waiting for an authorized account</h3><p>Public YouTube video counts in Trend Explorer are not private channel analytics.</p><Link className="button button-secondary" to="/accounts">View account integrations</Link></div>
    </div>
  );
}

export function AudiencePage() {
  return (
    <div className="page-stack">
      <div className="page-intro"><h2>Audience insights</h2><p>Audience themes and sentiment require comments or insights you are authorized to analyze.</p></div>
      <div className="panel empty-state"><Lightbulb size={28} /><h3>No audience data connected</h3><p>We do not display invented sentiment scores or sample audience demographics.</p><Link className="button button-secondary" to="/accounts">View account integrations</Link></div>
    </div>
  );
}

export function CalendarPage() {
  const workspace = useWorkspace();
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState('YouTube Shorts');
  const [scheduledAt, setScheduledAt] = useState(() => localDateTime(new Date(Date.now() + 86_400_000)));
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  function addEntry() {
    if (!title.trim() || !scheduledAt) {
      setMessage('Enter a title and date/time.');
      return;
    }
    const entry = {
      id: createId(), title: title.trim(), platform, scheduledAt, notes,
      status: 'planned' as CalendarStatus, createdAt: new Date().toISOString(),
    };
    updateWorkspace((current) => ({ ...current, calendar: [entry, ...current.calendar] }));
    setTitle('');
    setNotes('');
    setMessage('Content added to your calendar. This is a plan, not an automatic publishing job.');
  }

  function updateStatus(id: string, status: CalendarStatus) {
    updateWorkspace((current) => ({
      ...current,
      calendar: current.calendar.map((item) => item.id === id ? { ...item, status } : item),
    }));
  }

  function removeEntry(id: string) {
    updateWorkspace((current) => ({ ...current, calendar: current.calendar.filter((item) => item.id !== id) }));
  }

  const entries = [...workspace.calendar].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));

  return (
    <div className="page-stack">
      <div className="notice-box"><b>Planning calendar only.</b><p>Entries are saved in this browser. TrendMM Creator does not publish posts or schedule them with social networks automatically.</p></div>
      <div className="page-intro"><h2>Content calendar</h2><p>Plan upcoming videos and posts and keep track of their status.</p></div>
      <section className="panel">
        <div className="panel-header"><div><h3>Add a publishing plan</h3><p>Choose the platform and your intended publishing time.</p></div></div>
        <div className="form-grid">
          <label>Content title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Video or post title" /></label>
          <label>Platform<select value={platform} onChange={(event) => setPlatform(event.target.value)}>{contentPlatforms.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Date and time<input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} /></label>
          <label>Notes<input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Checklist, caption, reminder..." /></label>
        </div>
        <button className="button button-primary" onClick={addEntry}><Plus size={15} /> Add to calendar</button>
        {message && <p className="muted-text" role="status">{message}</p>}
      </section>
      <section className="panel">
        <div className="panel-header"><div><h3>Your content plan</h3><p>Upcoming and previous entries</p></div><span className="soft-pill">{workspace.calendar.length} entries</span></div>
        {entries.length === 0 ? <div className="empty-state compact-empty"><CalendarDays size={25} /><h3>Your calendar is empty</h3><p>Add your next planned video or social post above.</p></div> : <div className="saved-item-list">
          {entries.map((entry) => (
            <article className="calendar-entry" key={entry.id}>
              <div className="calendar-entry-date"><CalendarDays size={18} /><b>{dateLabel(entry.scheduledAt)}</b></div>
              <div className="calendar-entry-main"><h3>{entry.title}</h3><small>{entry.platform}{entry.notes ? ` · ${entry.notes}` : ''}</small></div>
              <select value={entry.status} aria-label={`Status for ${entry.title}`} onChange={(event) => updateStatus(entry.id, event.target.value as CalendarStatus)}><option value="planned">Planned</option><option value="draft">Draft</option><option value="published">Published</option><option value="cancelled">Cancelled</option></select>
              <button className="icon-button" aria-label="Delete calendar entry" onClick={() => removeEntry(entry.id)}><Trash2 size={15} /></button>
            </article>
          ))}
        </div>}
      </section>
    </div>
  );
}

export function CoachPage() {
  const workspace = useWorkspace();
  const tips: string[] = [];
  if (workspace.topics.length === 0) tips.push('Save two or three topics you want to research. Compare the public videos and note which topics fit your audience.');
  if (workspace.ideas.length > 0 && workspace.drafts.length === 0) tips.push('Turn one saved idea into a script outline, then add your own examples and sources.');
  if (workspace.drafts.length > 0 && workspace.calendar.length === 0) tips.push('Choose a publishing date for one of your scripts so it moves from an idea into a plan.');
  if (workspace.calendar.length > 0) tips.push('Review your calendar at the start of each week and update each item when its status changes.');
  if (tips.length === 0) tips.push('Start by researching a topic, saving an idea and creating your first script draft.');
  return (
    <div className="page-stack">
      <div className="notice-box"><b>Creator Coach uses simple workspace rules.</b><p>These suggestions are based on the work you have saved here. They are not AI analysis or recommendations based on social account performance.</p></div>
      <div className="page-intro"><h2>Creator coach</h2><p>Practical next steps from your saved creator workflow.</p></div>
      {tips.map((tip, index) => <div className="panel coach-tip" key={tip}><span className="topic-rank">0{index + 1}</span><p>{tip}</p></div>)}
    </div>
  );
}

export function NotificationsPage() {
  const workspace = useWorkspace();
  const now = Date.now();
  const upcoming = workspace.calendar
    .filter((item) => item.status === 'planned' && new Date(item.scheduledAt).getTime() >= now)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  return (
    <div className="page-stack">
      <div className="page-intro"><h2>Reminders</h2><p>Planned content that is still upcoming. Browser push notifications are not enabled.</p></div>
      {upcoming.length === 0 ? <div className="panel empty-state"><CheckCircle2 size={28} /><h3>No upcoming planned posts</h3><p>Add content to your calendar to see it here.</p><Link className="button button-secondary" to="/calendar">Open calendar</Link></div> : <div className="panel saved-item-list">
        {upcoming.map((item) => <div className="saved-topic-row" key={item.id}><CalendarDays size={17} /><div><b>{item.title}</b><small>{dateLabel(item.scheduledAt)} · {item.platform}</small></div><span className="soft-pill">Planned</span></div>)}
      </div>}
    </div>
  );
}

export function SettingsPage() {
  const workspace = useWorkspace();
  const [profile, setProfile] = useState(workspace.profile);
  const [apiKey, setApiKey] = useState(() => getSessionYouTubeKey());
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function saveProfile() {
    updateWorkspace((current) => ({ ...current, profile }));
    setMessage('Creator profile saved on this device.');
    setError('');
  }

  function saveApiKey() {
    saveSessionYouTubeKey(apiKey);
    setMessage(apiKey.trim() ? 'YouTube key saved for this browser tab session.' : 'YouTube key removed from this browser tab session.');
    setError('');
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `trendmm-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const ok = importWorkspaceJson(await file.text());
      if (!ok) throw new Error('The file is not a valid TrendMM Creator workspace export.');
      setProfile(getImportedProfileFromStorage());
      setMessage('Workspace data imported.');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not import this file.');
    } finally {
      event.target.value = '';
    }
  }

  function getImportedProfileFromStorage() {
    try {
      const raw = localStorage.getItem('trendmm-creator.workspace.v1');
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed === 'object' && parsed !== null && 'profile' in parsed) {
          return (parsed as { profile: typeof workspace.profile }).profile;
        }
      }
    } catch {
      // Leave the current form data unchanged if storage cannot be read.
    }
    return workspace.profile;
  }

  function deleteAllData() {
    if (!window.confirm('Delete all ideas, scripts, tracked topics, saved research reports, calendar entries and profile data from this browser? Export a backup first if you need one.')) return;
    clearWorkspace();
    setProfile({ displayName: 'Creator', niche: '', audience: '', language: 'my' });
    setMessage('Local workspace data cleared.');
    setError('');
  }

  return (
    <div className="page-stack">
      <div className="notice-box"><b>Local-first storage.</b><p>Your ideas, scripts, topics and calendar currently live in this browser only. They do not sync to another computer and clearing browser site data can remove them. Export a backup regularly.</p></div>
      <div className="page-intro"><h2>Settings</h2><p>Manage your creator profile, optional public YouTube research key and local workspace backup.</p></div>
      <section className="panel">
        <div className="panel-header"><div><h3>Creator profile</h3><p>Used to label your local workspace.</p></div></div>
        <div className="form-grid">
          <label>Display name<input value={profile.displayName} onChange={(event) => setProfile((current) => ({ ...current, displayName: event.target.value }))} /></label>
          <label>Creator niche<input value={profile.niche} onChange={(event) => setProfile((current) => ({ ...current, niche: event.target.value }))} placeholder="Technology, food, education..." /></label>
          <label>Target audience<input value={profile.audience} onChange={(event) => setProfile((current) => ({ ...current, audience: event.target.value }))} placeholder="Who do you create for?" /></label>
          <label>Default language<select value={profile.language} onChange={(event) => setProfile((current) => ({ ...current, language: event.target.value as ContentLanguage }))}>{languageNames.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        </div>
        <button className="button button-primary" onClick={saveProfile}><Save size={15} /> Save profile</button>
      </section>

      <section className="panel">
        <div className="panel-header"><div><h3>YouTube public research</h3><p>Optional key for loading the Myanmar popular videos chart.</p></div><KeyRound size={18} /></div>
        <label className="field-label">YouTube Data API v3 key<input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="Paste your Google Cloud API key" autoComplete="off" /></label>
        <div className="notice-box"><b>Protect this key before using it.</b><p>Enable YouTube Data API v3 and restrict the key to that API and your website referrer: <code>https://dawsanaye1494-hub.github.io/*</code>. The key is kept in session storage for this browser tab session, but browser-based keys are still visible to the browser and are not server secrets. Do not use an unrestricted key.</p></div>
        <div className="editor-actions">
          <a className="button button-secondary" href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer">Google Cloud credentials <ExternalLink size={14} /></a>
          <button className="button button-primary" onClick={saveApiKey}><Save size={15} /> Save session key</button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header"><div><h3>Backup and restore</h3><p>Download your local work and saved research reports or import a previous export.</p></div></div>
        <div className="backup-actions">
          <button className="button button-secondary" onClick={exportData}><Download size={15} /> Export workspace JSON</button>
          <label className="button button-secondary upload-button"><Upload size={15} /> Import workspace JSON<input type="file" accept="application/json,.json" onChange={importData} /></label>
        </div>
        <div className="data-summary"><span>{workspace.topics.length} topics</span><span>{workspace.ideas.length} ideas</span><span>{workspace.drafts.length} scripts</span><span>{workspace.calendar.length} calendar items</span><span>{workspace.researchReports.length} research reports</span></div>
      </section>
      <section className="panel danger-zone">
        <div><h3>Delete local workspace</h3><p>This permanently removes saved topics, ideas, scripts, calendar items and profile data from this browser.</p></div>
        <button className="button button-danger" onClick={deleteAllData}><Trash2 size={14} /> Delete local data</button>
      </section>
      {(message || error) && <div className={error ? 'inline-error' : 'notice-box'} role="status">{error || message}</div>}
    </div>
  );
}
