import { useEffect, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import './App.css';
import './Pricing.css';
import './Refresh.css';
import PhoneInput, { callingCode } from './PhoneInput';

const links = [
  ['Home', '/'], ['Explore', '/explore'], ['How it works', '/how-it-works'], ['For studios', '/studios'], ['Pricing', '/pricing'], ['About', '/about'], ['Contact', '/contact'],
];
function Logo({ dark = false }) { return <a className={`brand ${dark ? 'brand-dark' : ''}`} href="/" aria-label="MicOrbit home"><img src="/micorbit-logo.png" alt="MicOrbit" /></a>; }
function Arrow() { return <span aria-hidden="true">↗</span>; }
function Button({ href, children, secondary = false }) { return <a className={`button ${secondary ? 'button-secondary' : ''}`} href={href}>{children}</a>; }
function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return <header className="header"><div className="nav-wrap"><Logo dark /><button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}><span/><span/></button><nav className={open ? 'nav open' : 'nav'}>{links.map(([name, url]) => <a key={name} className={pathname === url ? 'active' : ''} href={url} onClick={() => setOpen(false)}>{name}</a>)}</nav><a className="nav-cta" href={CRM_LOGIN_URL}>Login into CRM <Arrow /></a></div></header>;
}
function Footer() { return <footer className="footer"><div className="footer-main"><div><Logo dark /><p>More meaningful conversations start here.</p></div><div className="footer-links">{links.slice(1).map(([n,u])=><a key={n} href={u}>{n}</a>)}</div><a className="footer-email" href="/contact">Contact us <Arrow /></a></div><div className="footer-bottom"><span>© 2026 MicOrbit</span><span>One platform. Three communities. Endless conversations.</span></div></footer>; }
function Eyebrow({ children }) { return <div className="eyebrow"><i />{children}</div>; }
function Icon({ type }) {
 const paths={mic:<><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></>, people:<><circle cx="9" cy="8" r="3"/><path d="M3 21v-2a6 6 0 0 1 12 0v2m1-16a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v1"/></>, studio:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/></>};
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}
function Home() { return <><main>
 <section className="hero"><div className="hero-copy"><Eyebrow>THE PODCASTING MARKETPLACE</Eyebrow><h1>Great conversations<br/>don’t happen <em>by chance.</em></h1><p className="hero-sub">Meet the voices, find the space, and make your next podcast happen with MicOrbit.</p><div className="hero-actions"><Button href="/explore">Explore the community <Arrow /></Button><Button href="/how-it-works" secondary>See how it works</Button></div><div className="hero-proof"><div className="avatar-stack"><b>H</b><b>G</b><b>S</b></div><span>Hosts, guests & studios<br/><strong>all in one orbit</strong></span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><div className="sun"><Icon type="mic"/></div><div className="orbit-card card-host"><span className="mini-avatar orange">H</span><span><b>Podcast hosts</b><small>Find your next voice</small></span><i>↗</i></div><div className="orbit-card card-guest"><span className="mini-avatar blue">G</span><span><b>Featured guests</b><small>Bring a new point of view</small></span><i>↗</i></div><div className="orbit-card card-studio"><span className="mini-avatar cream"><Icon type="studio"/></span><span><b>Recording studios</b><small>Find your perfect room</small></span><i>↗</i></div><span className="art-caption">A bigger world of conversation</span></div></section>
 <section className="intro-band"><span>YOUR NEXT EPISODE STARTS WITH A CONNECTION</span><p>One platform. <b>Three communities.</b> Endless conversations.</p><a href="/explore">Meet your community <Arrow /></a></section>
 <section className="section community"><div className="section-heading"><div><Eyebrow>WHO’S IN YOUR ORBIT?</Eyebrow><h2>Everything a great<br/>podcast needs.</h2></div><p>Whether you’re behind the mic, in front of it, or building the room around it—there’s a place for you here.</p></div><div className="community-grid">{[['mic','01 / HOSTS','Lead the conversation','Connect with thoughtful guests who bring fresh ideas, expertise and stories to your show.','/explore'],['people','02 / GUESTS','Share what you know','Find podcast hosts looking for your perspective, experience and expertise.','/explore'],['studio','03 / STUDIOS','Make room for ideas','Showcase your recording space and meet creators looking for a place to make something great.','/studios']].map(([icon,n,title,desc,url])=><a href={url} className="community-card" key={n}><span className="iconbox"><Icon type={icon}/></span><span className="card-kicker">{n}</span><h3>{title}</h3><p>{desc}</p><span className="text-link">Explore {icon==='studio'?'studios':'the community'} <Arrow /></span></a>)}</div></section>
 <section className="feature-strip"><div className="feature-visual"><div className="pin pin-a">⌖ <span>Mumbai</span></div><div className="pin pin-b">⌖ <span>Bengaluru</span></div><div className="map-line line-a"/><div className="map-line line-b"/><div className="map-line line-c"/><div className="map-center">MO</div><div className="map-label">Find your people<br/><b>wherever they are.</b></div></div><div className="feature-copy"><Eyebrow>BUILT AROUND YOU</Eyebrow><h2>Your city is just<br/>the beginning.</h2><p>Discover hosts, guests and studios nearby—or search anywhere you want to record. The right connection could be just around the corner, or across the country.</p><a className="text-link" href="/explore">Discover location-based search <Arrow /></a></div></section>
 <section className="closing-cta"><Eyebrow>LET’S MAKE SOMETHING WORTH HEARING</Eyebrow><h2>Your next great conversation<br/>is out there.</h2><Button href="/pricing">Explore membership <Arrow /></Button><div className="cta-orbit"/></section>
 </main></>; }
function Explore() { return <main className="inner-page"><section className="page-hero"><Eyebrow>DISCOVER YOUR PEOPLE</Eyebrow><h1>Find your next<br/><em>great connection.</em></h1><p>Explore a growing community of podcast hosts, guests and studios. Search by city, topic or the kind of conversation you want to create.</p><Button href="/contact">Get early access <Arrow /></Button></section><section className="section"><div className="section-heading"><div><Eyebrow>THREE WAYS TO CONNECT</Eyebrow><h2>There’s a place<br/>for your next idea.</h2></div><p>MicOrbit brings the people and spaces behind great podcasts into one easy-to-explore marketplace.</p></div><div className="explore-list">{[['01','Hosts','Meet hosts building shows around the subjects you care about. Find people who are looking for a guest like you—or the right guest for your next episode.','mic'],['02','Guests','Put your expertise, lived experience and story in front of podcasts looking for fresh voices. Choose how you’d like to participate.','people'],['03','Studios','Browse podcast recording spaces by location and find a room that fits the session you have in mind.','studio']].map(([num,name,copy,icon])=><article className="explore-row" key={name}><span className="row-num">{num}</span><span className="row-icon"><Icon type={icon}/></span><div><h3>{name}</h3><p>{copy}</p></div><span className="row-arrow">↗</span></article>)}</div></section><section className="note-band"><Eyebrow>YOUR SEARCH, YOUR WAY</Eyebrow><h2>Near you, or somewhere new.</h2><p>Explore by city or locality, then narrow things down by availability, topic, expertise or free and paid options. Your next conversation doesn’t have to be in your own backyard.</p></section></main>; }
function HowItWorks() { return <main className="inner-page"><section className="page-hero"><Eyebrow>FROM IDEA TO RECORDING</Eyebrow><h1>Simple to find.<br/><em>Easy to plan.</em></h1><p>MicOrbit makes it easier to go from “we should record something” to finding the right people, the right space and a time that works.</p></section><section className="section"><div className="section-heading"><div><Eyebrow>THE MICORBIT FLOW</Eyebrow><h2>A little planning.<br/>A lot of possibility.</h2></div><p>Each booking is built around real availability, clear details and a schedule that works for everyone.</p></div><div className="steps-grid">{[['01','Find your fit','Browse hosts, guests and studios. Search in your city or wherever your next episode takes you.'],['02','Choose a time','Explore available dates and slots, then pick the session length that suits your plans—from one to six hours.'],['03','Send a request','Review the details and any applicable price, then send a booking request to the host, guest or studio.'],['04','Make it happen','Once the request is confirmed, your booking details are together and your next conversation is on the calendar.']].map(([n,t,d])=><article className="step-card" key={n}><span>{n}</span><i/><h3>{t}</h3><p>{d}</p></article>)}</div></section><section className="split-feature"><div className="availability-art"><div className="calendar-head"><span>YOUR SESSION</span><b>Pick a time that works.</b></div><div className="calendar-days">{['M','T','W','T','F','S','S'].map((d,i)=><span key={i}>{d}</span>)}</div><div className="calendar-dates">{[18,19,20,21,22,23,24,25,26,27,28,29,30,1].map((d,i)=><span className={i===5?'selected':''} key={i}>{d}</span>)}</div><div className="slots"><span>10:00 AM</span><span className="selected">11:00 AM</span><span>2:00 PM</span></div><div className="duration">Session length <b>2 hours⌄</b></div></div><div><Eyebrow>REAL AVAILABILITY</Eyebrow><h2>Make time for<br/>the good stuff.</h2><p>Availability calendars help you find a session window that fits. Choose a date, start time and duration, then send a request with the details in one place.</p><p>Bookings are designed to prevent overlapping sessions, so everyone can plan with confidence.</p></div></section><section className="note-band"><Eyebrow>FREE OR PAID</Eyebrow><h2>Good conversations take many forms.</h2><p>Hosts and guests can choose whether they offer or join sessions for free or for a fee. Studio rentals are booked by the hour. Any applicable price is shown as part of the booking details.</p></section></main>; }
function Studios() { return <main className="inner-page"><section className="page-hero studio-hero"><Eyebrow>FOR RECORDING STUDIOS</Eyebrow><h1>A room for every<br/><em>kind of conversation.</em></h1><p>Put your studio on the map. Help podcast creators discover a recording space that feels right for their next session.</p><Button href="mailto:hello@micorbit.com">List your studio <Arrow /></Button></section><section className="studio-feature"><div className="studio-image"><div className="studio-window"/><div className="studio-mic"><Icon type="mic"/></div><div className="studio-caption"><span>YOUR SPACE</span><b>Ready for its close-up.</b></div></div><div><Eyebrow>YOUR SPACE, DISCOVERABLE</Eyebrow><h2>Help the right people<br/>find your room.</h2><p>Create a studio listing and show creators the name and image of your space as they browse. When a booking is confirmed, they can access the full details they need for their session.</p><a className="text-link" href="mailto:hello@micorbit.com">Ask about studio listings <Arrow /></a></div></section><section className="section"><div className="section-heading"><div><Eyebrow>MADE FOR THE WAY STUDIOS WORK</Eyebrow><h2>From first look<br/>to booked session.</h2></div><p>Give creators a clear path to explore your space and plan the time they need to record.</p></div><div className="studio-perks">{[['01','Show your space','Add your studio name and images so creators can see the room and get a feel for it.'],['02','Set your availability','Share the dates and time slots your studio is available for recording.'],['03','Set an hourly rate','Choose your hourly pricing and let booking details reflect the selected session length.'],['04','Manage requests','Receive booking requests and keep upcoming and completed sessions organized.']].map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section><section className="note-band"><Eyebrow>BUILT FOR PODCAST CREATORS</Eyebrow><h2>Make a little more room for ideas.</h2><p>From a one-hour recording to a full afternoon in the studio, MicOrbit helps creators find spaces by location and book around the hours they need.</p><a className="text-link" href="/how-it-works">See how booking works <Arrow /></a></section></main>; }
function About() { return <main className="inner-page"><section className="page-hero"><Eyebrow>ABOUT MICORBIT</Eyebrow><h1>Better conversations<br/>begin with <em>connection.</em></h1><p>MicOrbit is a location-based podcast marketplace bringing hosts, guests and studios together—so finding the people and places for your next episode can feel effortless.</p></section><section className="manifesto"><span className="manifesto-mark">“</span><p>One platform.<br/>Three communities.<br/><em>Endless conversations.</em></p><span className="manifesto-line"/></section><section className="section"><div className="section-heading"><div><Eyebrow>OUR POINT OF VIEW</Eyebrow><h2>More than a place<br/>to book a room.</h2></div><p>Every podcast begins with a spark: a subject worth exploring, a voice worth hearing, and a place where it all comes together.</p></div><div className="values-grid">{[['01','Connection first','Bring curious hosts and compelling guests closer together.'],['02','Made for discovery','Find people and places near you, or open the map to a new city.'],['03','Room to create','Make podcast sessions easier to plan around real schedules and clear booking details.']].map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section><section className="closing-cta"><Eyebrow>COME BE PART OF IT</Eyebrow><h2>There’s a conversation<br/>with your name on it.</h2><Button href="/explore">Explore MicOrbit <Arrow /></Button><div className="cta-orbit"/></section></main>; }
const CRM_LOGIN_URL = process.env.REACT_APP_CRM_LOGIN_URL || 'http://localhost:3001/login';
const API_BASE = (process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
const plans = { host: 'Host', studio: 'Studios', guest: 'Guest' };
function Pricing() {
 const [billing,setBilling]=useState('month');
 return <main className="inner-page"><section className="page-hero pricing-hero"><Eyebrow>SIMPLE, CLEAR PRICING</Eyebrow><h1>Your next conversation<br/><em>starts here.</em></h1><p>Choose the MicOrbit plan that fits your place in the podcast community. Choose monthly or yearly access to discovery and booking tools.</p><div className="billing-toggle"><button className={billing==='month'?'selected':''} onClick={()=>setBilling('month')}>Monthly</button><button className={billing==='year'?'selected':''} onClick={()=>setBilling('year')}>Yearly <span>Save 16%</span></button></div></section><section className="pricing-section"><div className="pricing-grid">{[['host','For hosts','Find the voices that make your show.'],['studio','For studios','Put your recording space in the spotlight.'],['guest','For guests','Bring your perspective to the mic.']].map(([key,title,desc])=><article className={`price-card ${key==='studio'?'featured':''}`} key={key}>{key==='studio'&&<div className="popular-tag">MOST POPULAR</div>}<div className="price-icon"><Icon type={key==='studio'?'studio':key==='host'?'mic':'people'}/></div><h2>{title}</h2><p>{desc}</p><div className="price-amount"><strong>₹{billing==='month'?'99':'999'}</strong><span> / {billing==='month'?'month':'year'}</span></div><div className="price-note">{billing==='year'?'12 months of access':'1 month of access'}</div><ul><li>Build your professional profile</li><li>Discover people and places by location</li><li>Manage availability and booking requests</li><li>Free and paid participation options</li></ul><a className="button price-button" href={`/checkout?plan=${key}&billing=${billing}`}>Subscribe <Arrow/></a></article>)}</div><p className="pricing-footnote">All prices are in Indian Rupees (INR).</p></section></main>;
}
function Checkout() {
 const [plan, setPlan] = useState(() => {
  const selectedPlan = new URLSearchParams(window.location.search).get('plan');
  return Object.prototype.hasOwnProperty.call(plans, selectedPlan) ? selectedPlan : 'host';
 });
 const [billing, setBilling] = useState(() =>
  new URLSearchParams(window.location.search).get('billing') === 'year' ? 'year' : 'month'
 );
 const [busy, setBusy] = useState(false);
 const [message, setMessage] = useState('');
 const [phone, setPhone] = useState('');
 const [phoneCountry, setPhoneCountry] = useState('IN');
 const [documents, setDocuments] = useState(null);
 const [termsError, setTermsError] = useState(false);
 const [termsAttempt, setTermsAttempt] = useState(0);
 const [acceptedDocument, setAcceptedDocument] = useState(null);
 const terms = documents?.[plan];
 const consentAccepted = Boolean(terms && acceptedDocument === terms.id);
 const price = billing === 'year' ? 999 : 99;

 useEffect(() => {
  const controller = new AbortController();
  fetch(`${API_BASE}/checkout/terms`, {
   headers: { Accept: 'application/json' },
   signal: controller.signal,
   cache: 'no-store',
  }).then(async response => {
   if (!response.ok) throw new Error('Could not load terms.');
   const data = await response.json();
   if (!controller.signal.aborted) setDocuments(data.terms ?? {});
  }).catch(() => {
   if (!controller.signal.aborted) setTermsError(true);
  });
  return () => controller.abort();
 }, [termsAttempt]);

 function reloadTerms() {
  setAcceptedDocument(null);
  setDocuments(null);
  setTermsError(false);
  setTermsAttempt(attempt => attempt + 1);
 }

 async function pay(event) {
  event.preventDefault();
  if (busy || !consentAccepted) return;
  const form = event.currentTarget;
  const fields = Object.fromEntries(new FormData(form).entries());
  const invoice = {
   name: fields.name,
   email: fields.email,
   phone,
   country_code: callingCode(phoneCountry),
   company: fields.company,
   address: fields.address,
   city: fields.city,
   state: fields.state,
   postal_code: fields.postal_code,
   gstin: fields.gstin,
  };
  if (fields.password !== fields.password_confirmation) {
   setMessage('Your passwords do not match.');
   return;
  }
  setBusy(true);
  setMessage('');

  try {
   const response = await fetch(`${API_BASE}/checkout/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
     plan, billing_period: billing, invoice,
     password: fields.password, password_confirmation: fields.password_confirmation,
     consent: { accepted: true, document_id: terms.id },
    }),
   });
   const result = await response.json();
   if (!response.ok) {
    if (result.errors?.['consent.document_id']) reloadTerms();
    const errors = Object.values(result.errors || {}).flat();
    throw new Error(errors.length ? errors.join(' ') : result.message || 'We could not save your registration. Please try again.');
   }
   form.reset();
   const loginUrl = new URL(CRM_LOGIN_URL);
   loginUrl.searchParams.set('registered', '1');
   window.location.assign(loginUrl.toString());
   window.scrollTo(0, 0);
  } catch (error) {
   setMessage(error.message || 'Checkout is unavailable right now.');
  } finally {
   setBusy(false);
  }
 }

 return <main className="inner-page">
  <section className="page-hero checkout-hero">
   <Eyebrow>SECURE CHECKOUT</Eyebrow>
   <h1>Let’s get you<br/><em>in the orbit.</em></h1>
   <p>Create your MicOrbit CRM login and choose your subscription to complete registration.</p>
  </section>
  <section className="checkout-layout">
   <form className="checkout-form" onSubmit={pay}>
    <section className="checkout-step">
     <div className="checkout-section-title"><span>01</span><div><h2>Personal details</h2><p>Set up the account and invoice contact details.</p></div></div>
     <div className="form-grid">
      <label><span className="field-caption">Full name</span><input name="name" autoComplete="name" required maxLength="120"/></label>
      <label><span className="field-caption">Email address <span>Contact email</span></span><input name="email" type="email" autoComplete="email" required maxLength="190"/></label>
      <div className="checkout-phone-field"><label className="field-caption" htmlFor="registration-phone">Mobile number <span>CRM username</span></label><PhoneInput id="registration-phone" value={phone} country={phoneCountry} onChange={setPhone} onCountryChange={setPhoneCountry} disabled={busy}/></div>
      <label><span className="field-caption">Company / business name <span>(optional)</span></span><input name="company" autoComplete="organization" maxLength="150"/></label>
      <label><span className="field-caption">Password <span>At least 8 characters</span></span><input name="password" type="password" autoComplete="new-password" required minLength="8" maxLength="100"/></label>
      <label><span className="field-caption">Confirm password</span><input name="password_confirmation" type="password" autoComplete="new-password" required minLength="8" maxLength="100"/></label>
      <label className="wide"><span className="field-caption">Billing address</span><input name="address" autoComplete="street-address" required maxLength="255"/></label>
      <label><span className="field-caption">City</span><input name="city" autoComplete="address-level2" required maxLength="100"/></label>
      <label><span className="field-caption">State</span><input name="state" autoComplete="address-level1" required maxLength="100"/></label>
      <label><span className="field-caption">Postal code</span><input name="postal_code" autoComplete="postal-code" required maxLength="12"/></label>
      <label><span className="field-caption">GSTIN <span>(optional)</span></span><input name="gstin" maxLength="15"/></label>
     </div>
    </section>
    <section className="checkout-step subscription-step">
     <div className="checkout-section-title"><span>02</span><div><h2>Subscription details</h2><p>Choose a plan and billing period.</p></div></div>
     <div className="form-grid subscription-fields">
      <label><span className="field-caption">Plan</span><select name="plan" value={plan} disabled={busy} onChange={event => {
       if (event.target.value === plan) return;
       setPlan(event.target.value);
       setAcceptedDocument(null);
       setMessage('');
      }}><option value="host">Host</option><option value="studio">Studios</option><option value="guest">Guest</option></select></label>
      <label><span className="field-caption">Billing type</span><select name="billing_period" value={billing} disabled={busy} onChange={(event) => setBilling(event.target.value)}><option value="month">Monthly</option><option value="year">Yearly</option></select></label>
     </div>
    </section>
    <section className="checkout-consent" aria-labelledby="checkout-consent-title">
     <h2 id="checkout-consent-title">Registration consent</h2>
     {terms ? <>
      <a className="checkout-terms-link" href={`${API_BASE}/checkout/terms/${encodeURIComponent(terms.id)}`}
       target="_blank" rel="noopener noreferrer">{terms.title} (PDF, opens in a new tab) <Arrow/></a>
      <label className="checkout-consent-check">
       <input type="checkbox" required disabled={busy} checked={consentAccepted}
        onChange={event => setAcceptedDocument(event.target.checked ? terms.id : null)}/>
       <span>
        <strong>I have read and agree to the registration terms above.</strong>
        <span>{terms.declaration}</span>
       </span>
      </label>
     </> : termsError || documents ? <p role="status">
      The registration terms for this plan are unavailable.{' '}
      <button type="button" onClick={reloadTerms}>Retry</button>
     </p> : <p role="status">Loading registration terms…</p>}
    </section>
    {message&&<div className="form-message" role="status">{message}</div>}
    <button className="button pay-button" type="submit" disabled={busy || !consentAccepted}>{busy?'Saving your registration…':'Complete registration'} {!busy&&<Arrow/>}</button>
    <small className="secure-note">No payment will be collected during registration.</small>
   </form>
   <aside className="order-summary">
    <Eyebrow>ORDER SUMMARY</Eyebrow><h2>{plans[plan]} plan</h2>
    <div className="summary-line"><span>Subscription</span><b>{billing==='year'?'Annual':'Monthly'}</b></div>
    <div className="summary-line"><span>Duration</span><b>{billing==='year'?'12 months':'1 month'}</b></div>
    <div className="summary-total"><span>Total</span><b>₹{price}<small> / {billing}</small></b></div>
    <a href="/pricing" className="text-link">Change your plan <Arrow/></a>
    <p className="summary-help">Questions? <a href="/contact">Contact our team</a></p>
   </aside>
  </section>
 </main>;
}
function ThankYou() {
 const { state } = useLocation();
 const configuredLogin = CRM_LOGIN_URL;
 const loginUrl = /^https?:\/\//i.test(configuredLogin) ? configuredLogin : '';
 return <main className="thank-you-page">
  <section className="thank-you-card">
   <span className="thank-you-icon" aria-hidden="true">✓</span>
   <Eyebrow>WELCOME TO YOUR ORBIT</Eyebrow>
   <h1>Thank you for<br/><em>joining MicOrbit.</em></h1>
   <p>{state?.registered ? 'Your registration has been saved. Log in with your registered mobile number using your password or a mobile OTP.' : 'Once you complete registration, your mobile number will be your MicOrbit CRM username.'}</p>
   <div className="thank-you-note"><b>What happens next?</b><span>Your subscription selection is recorded. No payment has been collected. Your CRM workspace is ready. Continue to login to access your account.</span></div>
   <div className="thank-you-actions">{loginUrl ? <Button href={loginUrl}>Continue to CRM login <Arrow/></Button> : <Button href="/">Back to home <Arrow/></Button>}<a className="text-link" href="/contact">Contact our team <Arrow/></a></div>
  </section>
 </main>;
}
function Contact() {const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);async function submit(e){e.preventDefault();const form=e.currentTarget;setBusy(true);setStatus('');const fields=Object.fromEntries(new FormData(form).entries());try{const r=await fetch(`${API_BASE}/contact`,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(fields)});const data=await r.json();if(!r.ok)throw new Error(data.message||'Your message could not be sent. Please try again.');form.reset();setStatus('Thanks for reaching out. Our team will be in touch soon.');}catch(error){setStatus(error.message||'Something went wrong. Please try again.');}finally{setBusy(false);}}return <main className="inner-page"><section className="page-hero"><Eyebrow>LET’S TALK</Eyebrow><h1>Good things start<br/>with <em>hello.</em></h1><p>Have a question about MicOrbit, subscriptions, or listing your studio? Send us a note and our team will get back to you.</p></section><section className="contact-layout"><div><Eyebrow>WE’RE ALL EARS</Eyebrow><h2>Tell us what’s<br/>on your mind.</h2><p>We’d love to hear from you—whether you’re a host, a guest, a studio, or simply curious about what we’re building.</p><a className="contact-email" href="mailto:hello@micorbit.com">hello@micorbit.com <Arrow/></a></div><form className="contact-form" onSubmit={submit}><label>Your name<input name="name" autoComplete="name" required maxLength="120"/></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength="190"/></label><label>What are you reaching out about?<select name="topic" required defaultValue=""><option value="" disabled>Select a topic</option><option>Host membership</option><option>Guest membership</option><option>Studio listing</option><option>Something else</option></select></label><label>Your message<textarea name="message" rows="5" required maxLength="3000"/></label>{status&&<div className="form-message" role="status">{status}</div>}<button className="button" type="submit" disabled={busy}>{busy?'Sending…':'Send message'} <Arrow/></button></form></section></main>;}
export function Layout({ children }) {
 const { pathname } = useLocation();
 useEffect(() => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (media.matches || !('IntersectionObserver' in window)) return;
  const elements = document.querySelectorAll('.section-heading, .community-card, .explore-row, .step-card, .studio-perks article, .values-grid article, .feature-copy, .studio-feature > div, .manifesto p');
  const observer = new IntersectionObserver(entries => {
   entries.forEach(entry => {
    if (entry.isIntersecting) {
     entry.target.classList.add('is-visible');
     observer.unobserve(entry.target);
    }
   });
  }, { threshold: 0.1 });
  elements.forEach((element, index) => {
   element.classList.add('reveal');
   element.style.setProperty('--reveal-delay', `${(index % 3) * 70}ms`);
   observer.observe(element);
  });
  return () => { observer.disconnect(); elements.forEach(element => element.classList.remove('reveal', 'is-visible')); };
 }, [pathname]);
 return <div className="site"><a className="skip-link" href="#main-content">Skip to content</a><Header/><div id="main-content" tabIndex="-1">{children}</div><Footer/></div>;
}
export { Home, Explore, HowItWorks, Studios, About, Pricing, Checkout, Contact, ThankYou };
export default function App() { return <BrowserRouter><Layout><Home /></Layout></BrowserRouter>; }
