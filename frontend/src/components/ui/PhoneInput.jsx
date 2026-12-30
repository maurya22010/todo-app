import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '../../utils/helpers';

const COUNTRIES = [
  { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳' },
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬' },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹' },
  { code: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸' },
  { code: 'NL', name: 'Netherlands', dial: '+31', flag: '🇳🇱' },
  { code: 'SE', name: 'Sweden', dial: '+46', flag: '🇸🇪' },
  { code: 'CH', name: 'Switzerland', dial: '+41', flag: '🇨🇭' },
  { code: 'BR', name: 'Brazil', dial: '+55', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', dial: '+52', flag: '🇲🇽' },
  { code: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', dial: '+82', flag: '🇰🇷' },
  { code: 'CN', name: 'China', dial: '+86', flag: '🇨🇳' },
  { code: 'NZ', name: 'New Zealand', dial: '+64', flag: '🇳🇿' },
  { code: 'ZA', name: 'South Africa', dial: '+27', flag: '🇿🇦' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦' },
  { code: 'PK', name: 'Pakistan', dial: '+92', flag: '🇵🇰' },
  { code: 'BD', name: 'Bangladesh', dial: '+880', flag: '🇧🇩' },
  { code: 'NP', name: 'Nepal', dial: '+977', flag: '🇳🇵' },
  { code: 'LK', name: 'Sri Lanka', dial: '+94', flag: '🇱🇰' },
  { code: 'ID', name: 'Indonesia', dial: '+62', flag: '🇮🇩' },
  { code: 'MY', name: 'Malaysia', dial: '+60', flag: '🇲🇾' },
  { code: 'PH', name: 'Philippines', dial: '+63', flag: '🇵🇭' },
  { code: 'TH', name: 'Thailand', dial: '+66', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', dial: '+84', flag: '🇻🇳' },
  { code: 'NG', name: 'Nigeria', dial: '+234', flag: '🇳🇬' },
  { code: 'EG', name: 'Egypt', dial: '+20', flag: '🇪🇬' },
  { code: 'IE', name: 'Ireland', dial: '+353', flag: '🇮🇪' },
  { code: 'PL', name: 'Poland', dial: '+48', flag: '🇵🇱' },
  { code: 'PT', name: 'Portugal', dial: '+351', flag: '🇵🇹' },
  { code: 'TR', name: 'Turkey', dial: '+90', flag: '🇹🇷' },
  { code: 'IL', name: 'Israel', dial: '+972', flag: '🇮🇱' },
];

const SORTED_BY_DIAL_DESC = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);

const parsePhoneValue = (rawValue = '') => {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) {
    return { country: COUNTRIES[0], number: '' };
  }
  const matched = SORTED_BY_DIAL_DESC.find((c) => trimmed.startsWith(c.dial));
  if (matched) {
    return {
      country: matched,
      number: trimmed.slice(matched.dial.length).replace(/[^\d]/g, ''),
    };
  }
  return {
    country: COUNTRIES[0],
    number: trimmed.replace(/[^\d]/g, ''),
  };
};

export const PhoneInput = ({
  label = 'Phone number',
  value = '',
  onChange,
  error,
  id = 'phone-input',
  placeholder = '9876543210',
  disabled = false,
}) => {
  const wrapperRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const parsed = useMemo(() => parsePhoneValue(value), [value]);
  const [selectedCountry, setSelectedCountry] = useState(parsed.country);
  const [localNumber, setLocalNumber] = useState(parsed.number);

  useEffect(() => {
    const next = parsePhoneValue(value);
    setSelectedCountry(next.country);
    setLocalNumber(next.number);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dial.includes(q)
    );
  }, [query]);

  const emitChange = (country, digits) => {
    const clean = digits.replace(/[^\d]/g, '').slice(0, 15);
    setLocalNumber(clean);
    if (!clean) {
      onChange?.('');
    } else {
      onChange?.(`${country.dial} ${clean}`);
    }
  };

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    setOpen(false);
    setQuery('');
    emitChange(country, localNumber);
  };

  return (
    <div className="w-full space-y-1.5" ref={wrapperRef}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <div
        className={cn(
          'relative flex h-10 w-full items-center rounded-lg border bg-white transition-colors focus-within:ring-2 focus-within:ring-brand-500/25 focus-within:border-brand-500',
          error ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/20' : 'border-slate-200',
          disabled ? 'cursor-not-allowed bg-slate-100 opacity-70' : ''
        )}
      >
        {/* Country Picker Button */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-full shrink-0 items-center gap-1.5 rounded-l-lg border-r border-slate-200 bg-slate-50/70 px-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none"
          aria-label="Select country code"
        >
          <span className="text-base leading-none">{selectedCountry.flag}</span>
          <span className="text-xs font-semibold text-slate-700">{selectedCountry.dial}</span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>

        {/* Numeric Phone Input */}
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          disabled={disabled}
          value={localNumber}
          onChange={(e) => emitChange(selectedCountry, e.target.value)}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 rounded-r-lg bg-transparent px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />

        {/* Dropdown */}
        {open && (
          <div className="absolute left-0 top-full z-40 mt-1.5 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-100 p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search country or code..."
                  className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <ul className="max-h-56 overflow-y-auto py-1 scrollbar-thin">
              {filteredCountries.length === 0 ? (
                <li className="px-3 py-2 text-center text-xs text-slate-400">
                  No countries found
                </li>
              ) : (
                filteredCountries.map((country) => {
                  const isSelected = country.code === selectedCountry.code;
                  return (
                    <li key={country.code}>
                      <button
                        type="button"
                        onClick={() => handleSelectCountry(country)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-slate-50',
                          isSelected ? 'bg-brand-50 text-brand-700' : 'text-slate-700'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="text-base leading-none">{country.flag}</span>
                          <span className="truncate font-medium">{country.name}</span>
                        </span>
                        <span className="shrink-0 text-xs font-medium text-slate-500">
                          {country.dial}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
};
