import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import './Portfolio.css';

const apiBase = (process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
const crmLogin = process.env.REACT_APP_CRM_LOGIN_URL || 'http://localhost:3001/login';
const roles = { host: 'Podcast host', guest: 'Podcast guest', studio: 'Recording studio' };
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function PortfolioContent({ profile }) {
  const [shareStatus, setShareStatus] = useState('');
  const studio = profile.role === 'studio';
  const [cover, ...gallery] = profile.images;
  const picture = path => new URL(path, new URL(apiBase, window.location.origin).origin).href;
  const subtitle = [profile.designation, profile.company].filter(Boolean).join(' · ');
  const shareUrl = window.location.origin + window.location.pathname;
  const highlights = [
    ['Location', profile.city],
    ['Session rate', profile.is_paid ? (profile.rate_varies_by_studio ? 'From ' : '') + money.format(profile.hourly_rate) + ' / hr' : 'Free sessions'],
    ...(studio && profile.rooms ? [['Recording rooms', profile.rooms]] : []),
  ].filter(([, value]) => value != null && value !== '');

  useEffect(() => {
    const previous = document.title;
    document.title = profile.name + ' | ' + roles[profile.role] + ' | MicOrbit';
    return () => { document.title = previous; };
  }, [profile.name, profile.role]);

  async function share() {
    setShareStatus('');
    try {
      if (navigator.share) await navigator.share({ title: profile.name + ' on MicOrbit', url: shareUrl });
      else {
        await navigator.clipboard.writeText(shareUrl);
        setShareStatus('Link copied');
      }
    } catch (error) {
      if (error.name !== 'AbortError') setShareStatus('You can copy the link from your browser address bar.');
    }
  }

  return <main className={`pf-page pf-${profile.role}`}>
    <div className="pf-shell">
      <section className={`pf-hero ${studio ? 'pf-hero-studio' : ''}`} aria-labelledby="pf-name">
        <div className="pf-intro">
          <p className="pf-role">{roles[profile.role]}{profile.verified && <span>✓ Verified</span>}</p>
          <h1 id="pf-name">{profile.name}</h1>
          {subtitle && <p className="pf-subtitle">{subtitle}</p>}
          {profile.city && <p className="pf-city">{profile.city}</p>}
          <div className="pf-actions">
            <a href={crmLogin} className="pf-connect">Connect on MicOrbit <span aria-hidden="true">↗</span></a>
            <button type="button" onClick={share}>{navigator.share ? 'Share portfolio' : 'Copy portfolio link'}</button>
          </div>
          {shareStatus && <p role="status" className="pf-share-status">{shareStatus}</p>}
        </div>
        <div className="pf-cover">
          {cover ? <img src={picture(cover)} alt={profile.name} fetchPriority="high"/> :
            <span className="pf-initials" aria-hidden="true">{Array.from(profile.name.trim())[0]?.toUpperCase()}</span>}
        </div>
      </section>
      <dl className="pf-facts">{highlights.map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="pf-content">
        {profile.bio && <section className="pf-section">
          <h2>{studio ? 'About the studio' : 'About'}</h2><p className="pf-bio">{profile.bio}</p>
        </section>}
        {[
          ['Podcast topics', profile.topics], ['Areas of expertise', profile.expertise],
        ].map(([heading, items]) => items?.length > 0 && <section className="pf-section" key={heading}>
          <h2>{heading}</h2><ul className="pf-tags">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </section>)}
        {gallery.length > 0 && <section className="pf-section">
          <h2>{studio ? 'Inside the studio' : 'Gallery'}</h2>
          <div className="pf-gallery">{gallery.map((path, index) =>
            <a key={index} href={picture(path)} target="_blank" rel="noopener noreferrer" aria-label={`Open gallery photo ${index + 2}`}>
              <img src={picture(path)} loading="lazy" alt=""/>
            </a>)}</div>
        </section>}
      </div>
    </div>
  </main>;
}

export default function Portfolio({ role }) {
  const { portfolioId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const key = role + '/' + portfolioId;
  const current = result?.key === key ? result : null;

  useEffect(() => {
    const request = new AbortController();
    fetch(`${apiBase}/portfolios/${encodeURIComponent(role)}/${encodeURIComponent(portfolioId)}`, {
      signal: request.signal, cache: 'no-store', headers: { Accept: 'application/json' },
    }).then(async response => {
      if (response.status === 404) return { missing: true };
      if (!response.ok) throw new Error('Portfolio unavailable');
      return response.json();
    }).then(data => {
      if (!request.signal.aborted) setResult({ key, ...data });
    }).catch(() => {
      if (!request.signal.aborted) setResult({ key, error: true });
    });
    return () => request.abort();
  }, [key, role, portfolioId]);

  useEffect(() => {
    if (current?.path && current.path !== pathname) navigate(current.path, { replace: true });
  }, [current, navigate, pathname]);

  if (!current?.portfolio) return <main className="pf-page pf-state">
    {!current ? <p role="status">Loading portfolio…</p> : <>
      <h1>{current.error ? 'Could not load this portfolio' : 'Portfolio unavailable'}</h1>
      {current.error ? <button type="button" onClick={() => window.location.reload()}>Try again</button> : <Link to="/">Visit MicOrbit</Link>}
    </>}
  </main>;

  return <PortfolioContent key={key} profile={current.portfolio}/>;
}
