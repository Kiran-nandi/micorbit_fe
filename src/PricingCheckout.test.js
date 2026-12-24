import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Pricing, Checkout } from './App';

// These components use full-page links; no router is involved in this handoff.
jest.mock('react-router-dom', () => ({}));
jest.mock('./PhoneInput', () => ({ __esModule: true, default: () => null, callingCode: () => '+91' }));

const terms = Object.fromEntries(['host', 'guest', 'studio'].map(plan => [plan, {
  id: plan + '-v1',
  title: plan[0].toUpperCase() + plan.slice(1) + ' Registration Consent & Terms and Conditions',
  declaration: 'Consent declaration for the ' + plan + ' plan.',
}]));
const originalFetch = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ terms }) }));
});

afterEach(() => {
  window.history.replaceState({}, '', '/');
  global.fetch = originalFetch;
});

test.each(['month', 'year'])('pricing carries each plan and %s billing into checkout', async billing => {
  const pricing = render(<Pricing />);
  if (billing === 'year') fireEvent.click(screen.getByRole('button', { name: /Yearly/ }));
  const selections = screen.getAllByRole('link', { name: /Subscribe/ }).map(link => link.getAttribute('href'));
  pricing.unmount();

  for (const [index, plan] of ['host', 'studio', 'guest'].entries()) {
    window.history.replaceState({}, '', selections[index]);
    const checkout = render(<Checkout />);
    expect(screen.getByRole('combobox', { name: 'Plan' })).toHaveValue(plan);
    expect(screen.getByRole('combobox', { name: 'Billing type' })).toHaveValue(billing);
    const summary = within(screen.getByRole('complementary'));
    expect(summary.getByRole('heading')).toHaveTextContent(`${{ host: 'Host', studio: 'Studios', guest: 'Guest' }[plan]} plan`);
    expect(summary.getByText(billing === 'year' ? /₹999/ : /₹99/)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: new RegExp(terms[plan].title) }))
      .toHaveAttribute('href', expect.stringContaining('/checkout/terms/' + terms[plan].id));
    checkout.unmount();
  }
});

test.each(['/checkout', '/checkout?plan=invalid&billing=invalid', '/checkout?plan=__proto__'])('checkout safely defaults for %s', async url => {
  window.history.replaceState({}, '', url);
  render(<Checkout />);
  expect(screen.getByRole('combobox', { name: 'Plan' })).toHaveValue('host');
  expect(screen.getByRole('combobox', { name: 'Billing type' })).toHaveValue('month');
  expect(await screen.findByRole('checkbox')).not.toBeChecked();
});

test('requires fresh consent when the plan changes and submits the accepted document ID', async () => {
  window.history.replaceState({}, '', '/checkout?plan=host');
  const { container } = render(<Checkout />);
  const form = container.querySelector('form');
  const register = screen.getByRole('button', { name: 'Complete registration' });
  const consent = await screen.findByRole('checkbox');
  expect(register).toBeDisabled();
  fireEvent.submit(form);
  expect(global.fetch.mock.calls.filter(([url]) => url.endsWith('/checkout/register'))).toHaveLength(0);

  fireEvent.click(consent);
  expect(register).toBeEnabled();
  fireEvent.change(screen.getByRole('combobox', { name: 'Plan' }), { target: { value: 'guest' } });
  expect(consent).not.toBeChecked();
  expect(register).toBeDisabled();
  expect(screen.getByText(terms.guest.declaration)).toBeInTheDocument();

  fireEvent.click(consent);
  fireEvent.change(screen.getByRole('combobox', { name: 'Plan' }), { target: { value: 'studio' } });
  expect(consent).not.toBeChecked();
  expect(register).toBeDisabled();
  expect(screen.getByText(terms.studio.declaration)).toBeInTheDocument();

  global.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Example validation error.' }) });
  fireEvent.click(consent);
  fireEvent.submit(form);

  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/checkout/register'),
    expect.objectContaining({ method: 'POST' })));
  const [, request] = global.fetch.mock.calls.find(([url]) => url.endsWith('/checkout/register'));
  expect(JSON.parse(request.body)).toMatchObject({
    plan: 'studio',
    consent: { accepted: true, document_id: 'studio-v1' },
  });
  expect(await screen.findByText('Example validation error.')).toBeInTheDocument();
});
