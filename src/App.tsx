import { useEffect, useMemo, useState } from 'react';
import { simulate, type Inputs } from './model';
import { lang, locale, t } from './i18n';
import CashChart from './CashChart';

const CURRENCIES = ['MXN', 'USD', 'EUR'] as const;
type Currency = (typeof CURRENCIES)[number];

const DEFAULTS: Inputs = { mrr: 250000, expenses: 400000, cash: 1500000, growth: 0.1, churn: 0.02 };

// The scenario lives in the URL so it can be shared: ?mrr=…&exp=…&cash=…&g=10&ch=2&cur=MXN
function readUrl(): { inputs: Inputs; currency: Currency } {
  const q = new URLSearchParams(window.location.search);
  const num = (key: string, fallback: number) => {
    const v = Number(q.get(key));
    return q.has(key) && Number.isFinite(v) ? v : fallback;
  };
  const cur = q.get('cur') as Currency;
  return {
    inputs: {
      mrr: Math.max(0, num('mrr', DEFAULTS.mrr)),
      expenses: Math.max(0, num('exp', DEFAULTS.expenses)),
      cash: Math.max(0, num('cash', DEFAULTS.cash)),
      growth: num('g', DEFAULTS.growth * 100) / 100,
      churn: Math.max(0, num('ch', DEFAULTS.churn * 100)) / 100,
    },
    currency: CURRENCIES.includes(cur) ? cur : lang === 'en' ? 'USD' : 'MXN',
  };
}

function toQuery(i: Inputs, currency: Currency) {
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return new URLSearchParams({
    mrr: String(i.mrr),
    exp: String(i.expenses),
    cash: String(i.cash),
    g: String(round(i.growth * 100)),
    ch: String(round(i.churn * 100)),
    cur: currency,
  }).toString();
}

export default function App() {
  const initial = useMemo(readUrl, []);
  const [inputs, setInputs] = useState<Inputs>(initial.inputs);
  const [currency, setCurrency] = useState<Currency>(initial.currency);
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => simulate(inputs), [inputs]);

  const query = toQuery(inputs, currency);
  useEffect(() => {
    window.history.replaceState(null, '', `${window.location.pathname}?${query}`);
    // Keep the language switch pointing at the same scenario.
    document.querySelectorAll<HTMLAnchorElement>('a[data-lang-switch]').forEach((a) => {
      a.search = query;
    });
  }, [query]);

  const money = (v: number) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(v);
  const set = (key: keyof Inputs) => (v: number) => setInputs((prev) => ({ ...prev, [key]: v }));

  let sentence: string;
  if (result.alive) sentence = t.aliveText(result.breakEvenMonth!);
  else if (result.breakEvenMonth === null) sentence = t.deadNever(result.cashOutMonth);
  else sentence = t.deadShort(result.cashOutMonth!, result.breakEvenMonth, money(result.extraCapital!));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the URL in the address bar already has the scenario.
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      <section aria-label="Inputs" className="space-y-5">
        <div className="flex gap-1 text-xs" role="group" aria-label="Currency">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCurrency(c)}
              aria-pressed={currency === c}
              className={`px-2.5 py-1 rounded-full transition-colors ${
                currency === c ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-5 sm:gap-x-8 gap-y-5">
          <div className="col-span-2 sm:col-span-1">
            <MoneyInput label={t.cash} value={inputs.cash} onChange={set('cash')} />
          </div>
          <div className="hidden sm:block" />
          <MoneyInput label={t.mrr} value={inputs.mrr} onChange={set('mrr')} />
          <MoneyInput label={t.expenses} value={inputs.expenses} onChange={set('expenses')} />
          <PercentInput label={t.growth} value={inputs.growth} onChange={set('growth')} min={-50} />
          <PercentInput label={t.churn} value={inputs.churn} onChange={set('churn')} min={0} />
        </div>
      </section>

      <section aria-live="polite" className="space-y-6">
        <div>
          <p className={`text-3xl font-light tracking-tight ${result.alive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {result.alive ? t.alive : t.dead}
          </p>
          <p className="mt-2 text-gray-600">{sentence}</p>
        </div>

        <dl className="grid grid-cols-3 gap-4 border-y border-gray-100 py-5">
          <Stat
            label={t.breakEven}
            dot="bg-emerald-600"
            value={result.breakEvenMonth === null ? t.notIn5 : t.month(result.breakEvenMonth)}
          />
          <Stat
            label={t.cashOut}
            dot="bg-rose-600"
            value={result.cashOutMonth === null ? t.never : t.month(result.cashOutMonth)}
          />
          <Stat label={t.missing} value={result.extraCapital === null ? '—' : money(result.extraCapital)} />
        </dl>

        <div className="hidden sm:block">
          <p className="text-xs uppercase tracking-[0.15em] text-gray-400 mb-3">{t.chartTitle}</p>
          <CashChart result={result} format={money} monthLabel={t.month} />
        </div>

        <button type="button" onClick={copyLink} className="text-sm text-blue-500 hover:text-blue-600">
          {copied ? t.copied : t.copy}
        </button>
      </section>
    </div>
  );
}

function Stat({ label, value, dot }: { label: string; value: string; dot?: string }) {
  return (
    <div>
      <dt className="text-xs text-gray-400 flex items-center gap-1.5">
        {dot && <span className={`hidden sm:inline-block w-1.5 h-1.5 rounded-full ${dot}`} aria-hidden />}
        {label}
      </dt>
      <dd className="mt-1 text-lg sm:text-xl text-gray-900">{value}</dd>
    </div>
  );
}

const fieldClass =
  'mt-1.5 w-full border-0 border-b border-gray-200 bg-transparent px-0 py-1.5 text-lg text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-0';

function MoneyInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');
  const shown = focused ? draft : value.toLocaleString(locale);
  return (
    <label className="block">
      <span className="text-sm text-gray-500">{label}</span>
      <input
        type="text"
        inputMode="numeric"
        className={fieldClass}
        value={shown}
        onFocus={() => {
          setDraft(value ? String(value) : '');
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^0-9]/g, '');
          setDraft(digits);
          onChange(digits ? Number(digits) : 0);
        }}
      />
    </label>
  );
}

function PercentInput({
  label,
  value,
  onChange,
  min,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
}) {
  return (
    <label className="block">
      <span className="text-sm text-gray-500">{label}</span>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          step={0.5}
          min={min}
          max={100}
          className={`${fieldClass} pr-6`}
          value={Math.round(value * 1000) / 10}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) onChange(Math.min(100, Math.max(min, v)) / 100);
          }}
        />
        <span className="absolute right-0 bottom-2 text-gray-400">%</span>
      </div>
    </label>
  );
}
