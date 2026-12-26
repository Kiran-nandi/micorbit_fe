import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../App';

const Superadmin = lazy(() => import('../Superadmin'));
const Portfolio = lazy(() => import('../Portfolio'));
const Home = lazy(() => import('../App').then((module) => ({ default: module.Home })));
const Explore = lazy(() => import('../App').then((module) => ({ default: module.Explore })));
const HowItWorks = lazy(() => import('../App').then((module) => ({ default: module.HowItWorks })));
const Studios = lazy(() => import('../App').then((module) => ({ default: module.Studios })));
const Pricing = lazy(() => import('../App').then((module) => ({ default: module.Pricing })));
const About = lazy(() => import('../App').then((module) => ({ default: module.About })));
const Contact = lazy(() => import('../App').then((module) => ({ default: module.Contact })));
const Checkout = lazy(() => import('../App').then((module) => ({ default: module.Checkout })));

const ThankYou = lazy(() => import('../App').then((module) => ({ default: module.ThankYou })));

const routeEntries = [
  ['/', Home],
  ['/explore', Explore],
  ['/how-it-works', HowItWorks],
  ['/studios', Studios],
  ['/pricing', Pricing],
  ['/about', About],
  ['/contact', Contact],
  ['/checkout', Checkout],
  ['/thank-you', ThankYou],
];

export default function SiteRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div role="status" style={{ padding: '48px', textAlign: 'center' }}>Loading page…</div>}>
        <Routes>
          {routeEntries.map(([routePath, Page]) => (
            <Route key={routePath} path={routePath} element={<Layout><Page /></Layout>} />
          ))}
          {['host', 'guest', 'studio'].map(role => (
            <Route key={role} path={`/${role}/:portfolioId/:slug?`} element={<Layout><Portfolio role={role} /></Layout>} />
          ))}
          <Route path="/superadmin" element={<Superadmin />} />
          <Route path="/superadmin/login" element={<Superadmin login />} />
          <Route path="*" element={<Layout><Home /></Layout>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
