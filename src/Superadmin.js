import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import PhoneInput, { callingCode } from './PhoneInput';
import './Superadmin.css';
import SuperadminMember from './SuperadminMember';

const apiBase = (process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
const tokenKey = 'micorbit_superadmin_session';
const number = new Intl.NumberFormat();
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const asDate = value => value ? dateTime.format(new Date(value)) : '—';
const money = (value, currency = 'INR') => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
const label = value => value ? value.replaceAll('_', ' ') : '—';

async function api(path, { body, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(apiBase + '/superadmin' + path, {
    method: body ? 'POST' : 'GET', headers, signal, cache: 'no-store',
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Object.values(data.errors || {})[0]?.[0] || data.message || 'The server could not complete this request.';
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('IN');
  const [challenge, setChallenge] = useState(null);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [clock, setClock] = useState(Date.now());
  const wait = challenge ? Math.max(0, Math.ceil((challenge.resendAt - clock) / 1000)) : 0;
  const expired = challenge && clock >= challenge.expiresAt;

  useEffect(() => {
    if (!challenge) return;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [challenge]);

  async function requestOtp() {
    const data = await api('/otp/request', { body: { username: phone, country_code: callingCode(country) } });
    const now = Date.now();
    setClock(now);
    setOtp('');
    setChallenge({ ...data, resendAt: now + data.retry_after * 1000, expiresAt: now + data.expires_in * 1000 });
  }

  async function run(action) {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    run(async () => {
      if (!challenge) {
        await requestOtp();
        return;
      }
      const data = await api('/otp/verify', { body: { challenge_id: challenge.challenge_id, otp } });
      sessionStorage.setItem(tokenKey, data.token);
      navigate('/superadmin', { replace: true });
    });
  }

  return <main className="sa-login">
    <section className="sa-login-card" aria-labelledby="sa-login-title">
      <Link className="sa-brand" to="/"><img src="/micorbit-logo.png" alt="MicOrbit" /></Link>
      <h1 id="sa-login-title">Superadmin sign-in</h1>
      <p>Enter your configured mobile number to access CRM administration.</p>
      <form onSubmit={submit} className="sa-form">
        <label htmlFor="sa-phone">Mobile number</label>
        <PhoneInput id="sa-phone" value={phone} country={country} onChange={setPhone} onCountryChange={setCountry} disabled={Boolean(challenge) || busy} />
        {challenge && <>
          {!expired && <div className="sa-preview" role="status"><span>Local preview code</span><strong>{challenge.debug_otp}</strong></div>}
          <label htmlFor="sa-code">One-time code</label>
          <input key={challenge.challenge_id} id="sa-code" autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, ''))} disabled={busy || expired} />
        </>}
        {expired && <p role="status">This code has expired. Request a new code.</p>}
        {error && <p className="sa-error" role="alert">{error}</p>}
        <button type="submit" className="sa-primary" disabled={busy || expired}>{challenge ? 'Verify and sign in' : 'Get one-time code'}</button>
        {challenge && <div className="sa-login-actions">
          <button type="button" disabled={busy} onClick={() => { setChallenge(null); setOtp(''); setError(''); }}>Change number</button>
          <button type="button" disabled={busy || wait > 0} onClick={() => run(requestOtp)}>{wait ? 'Resend in ' + wait + 's' : 'Resend code'}</button>
        </div>}
      </form>
    </section>
  </main>;
}

const sections = {
  overview: 'Overview',
  members: 'Members',
  profiles: 'Profiles',
  'host-categories': 'Host categories',
  'social-platforms': 'Social platforms',
  bookings: 'Bookings',
  subscriptions: 'Subscriptions',
  availability: 'Availability',
};

const columns = {
  members: [['Name', 'name'], ['Mobile', 'phone'], ['Email', 'email'], ['Status', row => row.is_suspended ? 'Suspended' : 'Active']],
  profiles: [['Name', 'name'], ['Role', row => label(row.role)], ['City', 'city'], ['Listing', row => row.published ? 'Published' : 'Unpublished'], ['Verification', row => row.verified ? 'Verified' : 'Unverified']],
  bookings: [['Reference', 'reference'], ['Booked by', 'booker_name'], ['Provider', 'provider_name'], ['Session time', row => asDate(row.starts_at)], ['Status', row => label(row.status)], ['Amount', row => money(row.amount)], ['Commission', row => money(row.commission)], ['Payment', row => label(row.payment_status)]],
  subscriptions: [['Member', row => row.member_name || 'Unlinked'], ['Plan', row => label(row.plan)], ['Billing', row => label(row.billing_period)], ['Status', row => row.status === 'active' && row.current_period_ends_at && Date.parse(row.current_period_ends_at) <= Date.now() ? 'Expired' : label(row.status)], ['Amount', row => money(row.amount / 100, row.currency)], ['Period ends', row => asDate(row.current_period_ends_at)], ['Mode', row => row.is_test ? 'Test' : 'Live']],
  availability: [['Member', 'member_name'], ['Starts', row => asDate(row.starts_at)], ['Ends', row => asDate(row.ends_at)]],
};

function Overview({ data, busy, mutate }) {
  const metrics = [
    ['Members', number.format(data.members)],
    ['Suspended members', number.format(data.suspended_members)],
    ['Published profiles', number.format(data.published_profiles)],
    ['Unverified profiles', number.format(data.unverified_profiles)],
    ['Bookings', number.format(Object.values(data.booking_statuses).reduce((sum, count) => sum + Number(count), 0))],
    ['Active subscriptions', number.format(data.active_subscriptions)],
    ['Open availability windows', number.format(data.open_availability)],
    ['Test booking revenue', money(data.test_booking_revenue)],
    ['Test booking commission', money(data.test_booking_commission)],
  ];
  return <>
    <div className="sa-metrics">
      {metrics.map(([name, value]) => <div key={name} className="sa-panel sa-metric"><span>{name}</span><strong>{value}</strong></div>)}
    </div>
    <div className="sa-overview-details">
      <section className="sa-panel">
        <h2>Booking status</h2>
        {Object.entries(data.booking_statuses).length
          ? <dl className="sa-breakdown">{Object.entries(data.booking_statuses).map(([status, count]) => <div key={status}><dt>{label(status)}</dt><dd>{number.format(count)}</dd></div>)}</dl>
          : <p>No bookings yet.</p>}
      </section>
      <section className="sa-panel">
        <h2>Booking fees</h2>
        <p>Both fees are included in the listed price. Updated rates apply to new bookings.</p>
        <form className="sa-commission" key={data.commission_percent + '/' + data.gateway_percent} onSubmit={event => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          mutate({
            action: 'booking_fees',
            percent: Number(values.get('percent')),
            gateway_percent: Number(values.get('gateway_percent')),
          });
        }}>
          <label>MicOrbit commission (%)<input name="percent" type="number" min="0" max="100" step="0.01" required defaultValue={data.commission_percent} /></label>
          <label>Payment gateway fee (%)<input name="gateway_percent" type="number" min="0" max="100" step="0.01" required defaultValue={data.gateway_percent} /></label>
          <button className="sa-primary" disabled={busy}>Save fees</button>
        </form>
      </section>
    </div>
  </>;
}

function RecordAction({ section, row, busy, mutate }) {
  if (section === 'members' && !row.is_admin) {
    const text = row.is_suspended ? 'Restore' : 'Suspend';
    return <button disabled={busy} onClick={() => {
      if (row.is_suspended || window.confirm('Suspend ' + row.name + '?')) {
        mutate({ action: row.is_suspended ? 'restore' : 'suspend', id: row.id });
      }
    }}>{text}</button>;
  }
  if (section === 'profiles') {
    return <button disabled={busy} onClick={() => mutate({ action: row.verified ? 'unverify' : 'verify', id: row.id })}>{row.verified ? 'Revoke verification' : 'Verify'}</button>;
  }
  if (section === 'bookings' && ['pending', 'confirmed'].includes(row.status)) {
    return <button disabled={busy} onClick={() => {
      if (window.confirm('Cancel booking ' + row.reference + '? Any test payment will be marked refunded.')) {
        mutate({ action: 'cancel', id: row.id });
      }
    }}>Cancel booking</button>;
  }
  return '—';
}

function Records({ section, data, busy, search, onSearch, onPage, mutate, onMember }) {
  const fields = columns[section];
  const actionable = ['members', 'profiles', 'bookings'].includes(section);
  return <section className="sa-panel">
    <form className="sa-search" onSubmit={event => {
      event.preventDefault();
      onSearch(new FormData(event.currentTarget).get('q').trim());
    }}>
      <label>Search {sections[section].toLowerCase()}<input type="search" name="q" defaultValue={search} maxLength={100} /></label>
      <button type="submit" disabled={busy}>Search</button>
    </form>
    {data && <>
      <div className="sa-table-scroll">
        <table>
          <thead><tr>{fields.map(([name]) => <th scope="col" key={name}>{name}</th>)}{actionable && <th scope="col">Actions</th>}</tr></thead>
          <tbody>
            {data.rows.map(row => <tr key={row.id}>
              {fields.map(([name, value]) => <td key={name}>{value === 'name' && ['members', 'profiles'].includes(section)
                ? <button className="sa-record-name" disabled={busy} onClick={() => onMember(section === 'profiles' ? row.user_id : row.id, row.name)}>{row.name}</button>
                : (typeof value === 'function' ? value(row) : row[value]) || '—'}</td>)}
              {actionable && <td><RecordAction section={section} row={row} busy={busy} mutate={mutate} /></td>}
            </tr>)}
            {!data.rows.length && <tr><td colSpan={fields.length + Number(actionable)}>No records found.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="sa-pagination">
        <span>{number.format(data.total)} records · Page {data.page} of {data.last_page}</span>
        <div>
          <button disabled={busy || data.page <= 1} onClick={() => onPage(data.page - 1)}>Previous</button>
          <button disabled={busy || data.page >= data.last_page} onClick={() => onPage(data.page + 1)}>Next</button>
        </div>
      </div>
    </>}
  </section>;
}

function HostCategories({ data, busy, mutate }) {
  const [editing, setEditing] = useState(null);
  const category = data.categories.find(row => row.code === editing);
  const labelInput = useRef(null);

  useEffect(() => {
    if (editing) labelInput.current?.focus();
  }, [editing]);

  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const path = category ? '/host-categories/' + encodeURIComponent(category.code) : '/host-categories';
    const saved = await mutate({
      label: values.get('label').trim(),
      sort_order: Number(values.get('sort_order')),
      is_active: values.has('is_active'),
    }, path);
    if (saved) {
      form.reset();
      setEditing(null);
    }
  }

  return <section className="sa-panel">
    <p>Changes appear in the mobile app and CRM. Archived categories stay on existing profiles.</p>
    <form key={category?.code || 'new'} className="sa-category-form" onSubmit={save}>
      <h2>{category ? 'Edit category' : 'Add a category'}</h2>
      <fieldset disabled={busy}>
        <label>Category label
          <input ref={labelInput} name="label" required maxLength={160} defaultValue={category?.label || ''} />
        </label>
        <label>Display order (lowest first)
          <input name="sort_order" required type="number" min="0" max="1000000" step="1" defaultValue={category?.sort_order ?? 10} />
        </label>
        <label className="sa-category-active">
          <input name="is_active" type="checkbox" defaultChecked={category?.is_active ?? true} />
          Available for selection
        </label>
        <div className="sa-category-actions">
          <button className="sa-primary">{category ? 'Save category' : 'Add category'}</button>
          {category && <button type="button" onClick={() => setEditing(null)}>Cancel</button>}
        </div>
      </fieldset>
    </form>
    <div className="sa-table-scroll">
      <table aria-label="Host categories">
        <thead><tr><th scope="col">Label</th><th scope="col">Order</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
        <tbody>
          {data.categories.map(row => <tr key={row.code}>
            <td>{row.label}</td><td>{row.sort_order}</td><td>{row.is_active ? 'Active' : 'Archived'}</td>
            <td><button disabled={busy} onClick={() => setEditing(row.code)} aria-label={'Edit ' + row.label}>Edit</button></td>
          </tr>)}
          {!data.categories.length && <tr><td colSpan={4}>No host categories yet.</td></tr>}
        </tbody>
      </table>
    </div>
  </section>;
}

function SocialPlatforms({ data, busy, mutate }) {
  return <section className="sa-panel">
    <p>Choose which platforms hosts can select in mobile and CRM. Hidden platforms stay on profiles that already use them.</p>
    <div className="sa-table-scroll">
      <table aria-label="Social platforms">
        <thead><tr><th scope="col">Platform</th><th scope="col">Visibility</th><th scope="col">Actions</th></tr></thead>
        <tbody>
          {data.platforms.map(row => {
            const action = row.is_active ? 'Hide' : 'Show';
            return <tr key={row.code}>
              <td>{row.label}</td><td>{row.is_active ? 'Visible' : 'Hidden'}</td>
              <td><button disabled={busy} aria-label={action + ' ' + row.label}
                onClick={() => mutate({ is_active: !row.is_active }, '/social-platforms/' + encodeURIComponent(row.code))}>
                {action}
              </button></td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  </section>;
}

function Dashboard({ token }) {
  const navigate = useNavigate();
  const [section, setSection] = useState('overview');
  const [search, setSearch] = useState('');
  const [member, setMember] = useState(null);
  const [memberTab, setMemberTab] = useState('profile');
  const [memberPage, setMemberPage] = useState(1);
  const [direction, setDirection] = useState('all');
  const memberHeading = useRef(null);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const memberPageKey = { subscriptions: 'subscription_page', availability: 'availability_page' }[memberTab] || 'page';
  const path = member
    ? '/members/' + member.id + '?' + new URLSearchParams({ direction, [memberPageKey]: memberPage })
    : columns[section]
    ? '/records/' + section + '?' + new URLSearchParams({ q: search, page })
    : '/' + section;
  const data = result?.path === path ? result.data : null;
  const loading = result?.path !== path || result?.refresh !== refresh;

  const endSession = useCallback(() => {
    sessionStorage.removeItem(tokenKey);
    navigate('/superadmin/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    api(path, { token, signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setResult({ path, refresh, data });
    }).catch(failure => {
      if (controller.signal.aborted) return;
      if (failure.status === 401) {
        endSession();
        return;
      }
      setError(failure.message);
      setResult(previous => ({ path, refresh, data: previous?.path === path ? previous.data : null }));
    });
    return () => controller.abort();
  }, [path, refresh, token, endSession]);

  useEffect(() => {
    if (member) memberHeading.current?.focus();
  }, [member]);

  function openMember(id, name) {
    setMember({ id, name });
    setMemberTab('profile');
    setMemberPage(1);
    setDirection('all');
    setNotice('');
  }

  async function mutate(body, path = '/actions') {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const data = await api(path, { body, token });
      setNotice(data.message);
      setRefresh(value => value + 1);
      return true;
    } catch (failure) {
      if (failure.status === 401) endSession();
      else setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await api('/logout', { body: {}, token });
      endSession();
    } catch (failure) {
      if (failure.status === 401) endSession();
      else setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="sa-dashboard">
    <aside className="sa-sidebar">
      <Link className="sa-brand" to="/"><img src="/micorbit-logo.png" alt="MicOrbit" /></Link>
      <span>CRM administration</span>
      <nav aria-label="CRM administration">{Object.entries(sections).map(([key, title]) =>
        <button key={key} aria-current={key === section ? 'page' : undefined} disabled={busy} onClick={() => {
          if (key === section) { setMember(null); return; }
          setMember(null);
          setSection(key);
          setPage(1);
          setSearch('');
          setNotice('');
        }}>{title}</button>)}
      </nav>
      <button className="sa-signout" disabled={busy} onClick={logout}>Sign out</button>
    </aside>
    <main className="sa-content">
      {member && <button type="button" onClick={() => setMember(null)}>← Back to {sections[section].toLowerCase()}</button>}
      <header className="sa-heading"><h1 ref={memberHeading} tabIndex={member ? -1 : undefined}>{member?.name || sections[section]}</h1>
        <button disabled={busy || loading} onClick={() => setRefresh(value => value + 1)}>Refresh</button>
      </header>
      {error && <p className="sa-error" role="alert">{error}</p>}
      {notice && <p className="sa-notice" role="status">{notice}</p>}
      {loading && <p role="status">Loading {member ? 'member details' : sections[section].toLowerCase()}…</p>}
      {member ? data && <SuperadminMember data={{ ...data, storage_origin: new URL(apiBase, window.location.origin).origin }}
        tab={memberTab} onTab={value => { setMemberTab(value); setMemberPage(1); }}
        direction={direction} onDirection={value => { setDirection(value); setMemberPage(1); }}
        onPage={setMemberPage} busy={loading} /> : <>
      {section === 'overview' && data && <Overview data={data} mutate={mutate} busy={busy || loading} />}
      {section === 'host-categories' && data && <HostCategories data={data} mutate={mutate} busy={busy || loading} />}
      {section === 'social-platforms' && data && <SocialPlatforms data={data} mutate={mutate} busy={busy || loading} />}
      {columns[section] && <Records key={section} section={section} data={data} busy={busy || loading} search={search} mutate={mutate}
        onMember={openMember} onPage={setPage} onSearch={value => { setPage(1); setSearch(value); }} />}
      </>}
    </main>
  </div>;
}

export default function Superadmin({ login = false }) {
  const token = sessionStorage.getItem(tokenKey);
  if (login) return token ? <Navigate to="/superadmin" replace /> : <Login />;
  return token ? <Dashboard token={token} /> : <Navigate to="/superadmin/login" replace />;
}
