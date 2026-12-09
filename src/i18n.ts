export type Lang = 'es' | 'en';

export const lang: Lang = document.documentElement.lang === 'en' ? 'en' : 'es';
export const locale = lang === 'en' ? 'en-US' : 'es-MX';

const strings = {
  es: {
    mrr: 'Ingresos mensuales',
    expenses: 'Gastos mensuales',
    cash: 'Caja hoy',
    growth: 'Crecimiento mensual',
    churn: 'Churn mensual',
    alive: 'Default alive',
    dead: 'Default dead',
    aliveText: (be: number) => `Llegas al punto de equilibrio en el mes ${be} sin quedarte sin caja.`,
    deadShort: (out: number, be: number, extra: string) =>
      `Te quedas sin caja en el mes ${out}, antes del equilibrio en el mes ${be}. Te faltan ${extra}.`,
    deadNever: (out: number | null) =>
      out === null
        ? 'Con estos números no llegas al punto de equilibrio en 5 años.'
        : `No llegas al punto de equilibrio y te quedas sin caja en el mes ${out}.`,
    breakEven: 'Punto de equilibrio',
    cashOut: 'Te quedas sin caja',
    missing: 'Capital que falta',
    month: (n: number) => `Mes ${n}`,
    never: 'Nunca',
    notIn5: 'Más de 5 años',
    chartTitle: 'Caja mes a mes',
    copy: 'Copiar enlace',
    copied: 'Enlace copiado',
  },
  en: {
    mrr: 'Monthly revenue',
    expenses: 'Monthly expenses',
    cash: 'Cash today',
    growth: 'Monthly growth',
    churn: 'Monthly churn',
    alive: 'Default alive',
    dead: 'Default dead',
    aliveText: (be: number) => `You reach break-even in month ${be} without running out of cash.`,
    deadShort: (out: number, be: number, extra: string) =>
      `You run out of cash in month ${out}, before break-even in month ${be}. You are ${extra} short.`,
    deadNever: (out: number | null) =>
      out === null
        ? 'With these numbers you do not reach break-even within 5 years.'
        : `You never reach break-even and run out of cash in month ${out}.`,
    breakEven: 'Break-even',
    cashOut: 'Cash runs out',
    missing: 'Capital missing',
    month: (n: number) => `Month ${n}`,
    never: 'Never',
    notIn5: 'Over 5 years',
    chartTitle: 'Cash, month by month',
    copy: 'Copy link',
    copied: 'Link copied',
  },
};

export const t = strings[lang];
