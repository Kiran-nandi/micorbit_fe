import { fireEvent, render, screen, within } from '@testing-library/react';
import { Pricing, Checkout } from './App';

// These components use full-page links; no router is involved in this handoff.
jest.mock('react-router-dom', () => ({}));
jest.mock('./PhoneInput', () => ({ __esModule: true, default: () => null }));

afterEach(() => window.history.replaceState({}, '', '/'));

test.each(['month', 'year'])('pricing carries each plan and %s billing into checkout', (billing) => {
  const pricing = render(<Pricing />);
  if (billing === 'year') fireEvent.click(screen.getByRole('button', { name: /Yearly/ }));
  const selections = screen.getAllByRole('link', { name: /Subscribe/ }).map(link => link.getAttribute('href'));
  pricing.unmount();

  ['host', 'studio', 'guest'].forEach((plan, index) => {
    window.history.replaceState({}, '', selections[index]);
    const checkout = render(<Checkout />);
    expect(screen.getByRole('combobox', { name: 'Plan' })).toHaveValue(plan);
    expect(screen.getByRole('combobox', { name: 'Billing type' })).toHaveValue(billing);
    const summary = within(screen.getByRole('complementary'));
    expect(summary.getByRole('heading')).toHaveTextContent(`${{ host: 'Host', studio: 'Studios', guest: 'Guest' }[plan]} plan`);
    expect(summary.getByText(billing === 'year' ? /₹999/ : /₹99/)).toBeInTheDocument();
    checkout.unmount();
  });
});

test.each(['/checkout', '/checkout?plan=invalid&billing=invalid', '/checkout?plan=__proto__'])('checkout safely defaults for %s', (url) => {
  window.history.replaceState({}, '', url);
  render(<Checkout />);
  expect(screen.getByRole('combobox', { name: 'Plan' })).toHaveValue('host');
  expect(screen.getByRole('combobox', { name: 'Billing type' })).toHaveValue('month');
});
