import './SuperadminMember.css';

const when = value => value ? new Date(value).toLocaleString() : '—';
const money = (value, currency = 'INR') => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency, minimumFractionDigits: 0,
}).format(value ?? 0);
const title = value => value?.replaceAll('_', ' ');
const yesNo = value => value == null ? '—' : value ? 'Yes' : 'No';

function Fields({ rows }) {
  return <dl className="sa-member-fields">{rows.map(([key, value]) => (
    <div key={key}><dt>{key}</dt><dd>{value === '' || value == null ? '—' : value}</dd></div>
  ))}</dl>;
}

const profileFields = {
  email: 'Profile email', phone: 'Profile phone', host_category: 'Host category',
  hosting_experience: 'Hosting experience', preferred_languages: 'Preferred languages', preferred_language: 'Preferred language',
  other_language: 'Other language', collaboration_interest: 'Collaboration interest',
  podcast_links: 'Notable podcast links', industry: 'Industry', other_industry: 'Other industry',
  leadership_role: 'Leadership role', website_url: 'Website', linkedin_url: 'LinkedIn',
  podcast_episode_url: 'Podcast episode', social_media_url: 'Social media',
  primary_social_url: 'Saved primary social URL', followers: 'Saved follower count',
};

function MemberProfile({ data }) {
  const { member, profile, host_category_label, platform_labels } = data;
  const details = profile?.profile_details ?? {};
  const platforms = details.social_platforms ?? details.platforms?.map(platform => ({ platform })) ?? [];
  return <div className="sa-member-profile">
    <section className="sa-panel">
      <h2>Account</h2>
      <Fields rows={[
        ['Member ID', member.id], ['Name', member.name], ['Email', member.email], ['Mobile', member.phone],
        ['Joined', when(member.created_at)], ['Email verified', when(member.email_verified_at)],
        ['Account status', member.is_suspended ? 'Suspended' : 'Active'],
        ['CRM administrator', yesNo(member.is_admin)],
        ['Email notifications', yesNo(member.notification_preferences?.email)],
        ['In-app notifications', yesNo(member.notification_preferences?.in_app)],
      ]}/>
    </section>
    <section className="sa-panel">
      <h2>Creator profile</h2>
      {profile ? <>
        <Fields rows={[
          ['Profile name', profile.name], ['Role', title(profile.role)], ['Published', yesNo(profile.published)],
          ['Verified', yesNo(profile.verified)], ['Designation', profile.designation], ['Company', profile.company],
          ['City', profile.city], ['Locality', profile.locality], ['Address', profile.address],
          ['Coordinates', profile.latitude != null && profile.longitude != null ? [profile.latitude, profile.longitude].join(', ') : null],
          ['Session type', profile.is_paid ? 'Paid' : 'Free'], ['Hourly price', money(profile.hourly_rate)],
          ['Biography', profile.bio], ['Topics', profile.topics?.join(', ')], ['Expertise', profile.expertise?.join(', ')],
          ...(profile.role === 'studio' ? [['Rooms', profile.rooms], ['Equipment', profile.equipment], ['Facilities', profile.facilities]] : []),
          ...Object.entries(profileFields).filter(([key]) => details[key] != null
            && (!details.preferred_languages || !['preferred_language', 'other_language'].includes(key))).map(([key, label]) => [
            label, key === 'host_category' ? host_category_label || title(details[key])
              : Array.isArray(details[key]) ? details[key].join('\n') : String(details[key]),
          ]),
        ]}/>
        {platforms.length > 0 && <>
          <h3>Social platforms</h3>
          <Fields rows={platforms.map(entry => [
            platform_labels[entry.platform] || entry.platform,
            [entry.url, entry.followers_range?.replace('over-1000000', '1M +').replace('100001-1000000', '100001-1M'),
              entry.followers_min != null && entry.followers_max != null ? entry.followers_min + '–' + entry.followers_max : null]
              .filter(Boolean).join('\n'),
          ])}/>
        </>}
        {profile.images?.length > 0 && <>
          <h3>Profile images</h3>
          <div className="sa-member-images">{profile.images.filter(path => path.startsWith('/storage/')).map(path =>
            <a key={path} href={data.storage_origin + path} target="_blank" rel="noreferrer">
              <img src={data.storage_origin + path} alt="Profile upload" loading="lazy"/>
            </a>)}</div>
        </>}
      </> : <p>This member has no creator profile yet.</p>}
    </section>
  </div>;
}

function History({ data, direction, onDirection, busy }) {
  return <section className="sa-panel">
    <div className="sa-member-section-head">
      <h2>Collaboration history</h2>
      <div className="sa-member-switches" aria-label="Collaboration direction">
        {['all', 'sent', 'received'].map(value => <button key={value} type="button"
          aria-pressed={direction === value} disabled={busy} onClick={() => onDirection(value)}>
          {value[0].toUpperCase() + value.slice(1)}
        </button>)}
      </div>
    </div>
    {!data.data.length ? <p>No collaborations for this selection.</p> : <div className="sa-table-scroll">
      <table>
        <thead><tr>{['Reference', 'Direction', 'Other member', 'Session', 'Status', 'Payment', 'Amount'].map(text => <th key={text} scope="col">{text}</th>)}</tr></thead>
        <tbody>{data.data.map(row => <tr key={row.id}>
          <td><details><summary>{row.reference}</summary><Fields rows={[
            ['Requested', when(row.created_at)], ['Ends', when(row.ends_at)], ['Duration', row.hours + ' hr'],
            ['Commission', money(row.commission)], ['Gateway fee', money(row.payment_gateway_fee)],
            ['Recorded refunds', money(row.refunded_amount || (row.payment_status === 'test_refunded' ? row.amount : 0))],
            ['Negotiation', title(row.negotiation_status)], ['Proposed total', row.proposed_amount == null ? null : money(row.proposed_amount)],
            ['Counterproposal', row.counter_proposal ? when(row.counter_proposal.starts_at) + ' · ' + row.counter_proposal.hours + ' hr · ' + money(row.counter_proposal.amount) : null],
            ['Note', row.note], ['Cancellation reason', row.cancellation_reason],
          ]}/></details></td>
          <td className="sa-member-cap">{row.direction}</td>
          <td>{row.direction === 'sent' ? row.provider_name : row.booker_name}</td>
          <td>{when(row.starts_at)}</td><td className="sa-member-cap">{title(row.status)}</td>
          <td className="sa-member-cap">{title(row.payment_status)}</td><td>{money(row.amount)}</td>
        </tr>)}</tbody>
      </table>
    </div>}
  </section>;
}

const tableColumns = {
  subscriptions: [
    ['Plan', row => title(row.plan)], ['Billing', row => title(row.billing_period)],
    ['Status', row => title(row.status)], ['Amount', row => money(row.amount / 100, row.currency)],
    ['Mode', row => row.is_test ? 'Test' : 'Live'], ['Registered', row => when(row.created_at)],
    ['Period ends', row => when(row.current_period_ends_at)],
  ],
  availability: [['Starts', row => when(row.starts_at)], ['Ends', row => when(row.ends_at)]],
};

export default function SuperadminMember({ data, tab, onTab, direction, onDirection, onPage, busy }) {
  const { counts, finances } = data;
  const records = data[tab];
  return <>
    <div className="sa-metrics">
      {[
        ['Collaborations sent', counts.sent], ['Collaborations received', counts.received],
        ['Completed collaborations', counts.completed], ['Net test earnings', money(finances.test_net)],
      ].map(([text, value]) => <div key={text} className="sa-panel sa-metric"><span>{text}</span><strong>{value}</strong></div>)}
    </div>
    <nav className="sa-member-switches sa-member-navigation" aria-label="Member details">
      {Object.entries({ profile: 'Profile', collaborations: 'Collaborations', earnings: 'Earnings', subscriptions: 'Subscriptions', availability: 'Availability' }).map(([value, text]) =>
        <button key={value} type="button" aria-current={tab === value ? 'page' : undefined} disabled={busy} onClick={() => onTab(value)}>{text}</button>)}
    </nav>
    {tab === 'profile' && <MemberProfile data={data}/>}
    {tab === 'collaborations' && <History data={records} direction={direction} onDirection={onDirection} busy={busy}/>}
    {tab === 'earnings' && <section className="sa-panel">
      <h2>Earnings and payments</h2>
      <p>Earnings include completed collaborations with a retained test payment. These figures are simulated.</p>
      <Fields rows={[
        ['Gross test earnings', money(finances.test_gross)], ['MicOrbit commission', money(finances.test_commission)],
        ['Payment gateway fees', money(finances.test_gateway)], ['Net test earnings', money(finances.test_net)],
        ['Test payments for open received collaborations', money(finances.test_paid_open)],
        ['Test payments for sent collaborations', money(finances.test_spent)],
        ['Recorded test refunds to this member', money(finances.test_refunded_to_member)],
        ['Recorded test refunds to bookers', money(finances.test_refunded_to_bookers)],
      ]}/>
    </section>}
    {tableColumns[tab] && <section className="sa-panel">
      <h2>{tab === 'subscriptions' ? 'Subscription history' : 'Availability history'}</h2>
      <div className="sa-table-scroll"><table>
        <thead><tr>{tableColumns[tab].map(([name]) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{records.data.map(row => <tr key={row.id}>{tableColumns[tab].map(([name, value]) => <td key={name}>{value(row)}</td>)}</tr>)}
        {!records.data.length && <tr><td colSpan={tableColumns[tab].length}>No records found.</td></tr>}</tbody>
      </table></div>
    </section>}
    {records?.last_page > 1 && <div className="sa-pagination">
      <span>{records.total} records · Page {records.current_page} of {records.last_page}</span>
      <div>
        <button disabled={busy || records.current_page <= 1} onClick={() => onPage(records.current_page - 1)}>Previous</button>
        <button disabled={busy || records.current_page >= records.last_page} onClick={() => onPage(records.current_page + 1)}>Next</button>
      </div>
    </div>}
  </>;
}
