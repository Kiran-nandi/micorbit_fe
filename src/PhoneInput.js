import { CountrySelector, FlagImage, defaultCountries, parseCountry } from 'react-international-phone';
import 'react-international-phone/style.css';
import './PhoneInput.css';

const countries = defaultCountries.map(parseCountry);

export function callingCode(country) {
  const dialCode = countries.find(({ iso2 }) => iso2 === country.toLowerCase())?.dialCode || '91';
  // NANP metadata includes the area code; the ten-digit national input already contains it.
  return `+${dialCode.length > 3 && dialCode.startsWith('1') ? '1' : dialCode}`;
}

export default function PhoneInput({ id, name = 'phone', value, country = 'IN', onChange, onCountryChange, disabled = false }) {
  const iso2 = country.toLowerCase();
  return <div className="phone-input">
    <CountrySelector
      selectedCountry={iso2}
      onSelect={selected => onCountryChange(selected.iso2.toUpperCase())}
      preferredCountries={['in']}
      disabled={disabled}
      renderButtonWrapper={({ rootProps }) => <button {...rootProps} type="button" className="phone-country-button" aria-label="Country calling code">
        <FlagImage iso2={iso2} size={22} />
        <span>{callingCode(country)}</span><span className="phone-country-arrow" aria-hidden="true" />
      </button>}
    />
    <input type="hidden" name="country_code" value={callingCode(country)} disabled={disabled} />
    <input className="phone-national-input" id={id} name={name} type="tel" inputMode="numeric" autoComplete="tel-national" value={value} onChange={event => onChange(event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" required minLength={10} maxLength={10} pattern="[0-9]{10}" title="Enter a 10-digit mobile number without the country code" disabled={disabled} />
  </div>;
}
