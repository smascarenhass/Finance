/** Plano de um streaming: nome do plano e valor mensal (R$). */
export type StreamingPlan = { label: string; amount: number };

/** Serviço de streaming com um ou mais planos. */
export type StreamingService = { name: string; plans: StreamingPlan[] };

/** Opções de streaming por serviço e plano (valores de referência mensais em R$). */
export const STREAMING_SERVICES: StreamingService[] = [
  {
    name: 'Netflix',
    plans: [
      { label: 'Padrão com anúncios (Full HD, 2 telas)', amount: 20.9 },
      { label: 'Padrão (Full HD, 2 telas, sem anúncios)', amount: 44.9 },
      { label: 'Premium (4K Ultra HD + HDR, 4 telas)', amount: 59.9 },
      { label: 'Assinante Extra (add-on no Padrão ou Premium)', amount: 12.9 },
    ],
  },
  {
    name: 'Disney+',
    plans: [
      { label: 'Standard', amount: 43.9 },
      { label: 'Premium (4K)', amount: 55.9 },
    ],
  },
  {
    name: 'HBO Max',
    plans: [
      { label: 'Com anúncios', amount: 27.9 },
      { label: 'Standard', amount: 34.9 },
      { label: 'Premium (4K)', amount: 49.9 },
    ],
  },
  {
    name: 'Amazon Prime Video',
    plans: [
      { label: 'Prime (mensal)', amount: 19.9 },
      { label: 'Prime (anual ÷12)', amount: 16.58 },
    ],
  },
  {
    name: 'Spotify',
    plans: [
      { label: 'Individual', amount: 21.9 },
      { label: 'Duo', amount: 27.9 },
      { label: 'Família', amount: 26.9 },
      { label: 'Universitário', amount: 11.9 },
    ],
  },
  {
    name: 'YouTube Premium',
    plans: [
      { label: 'Individual', amount: 34.9 },
      { label: 'Família', amount: 54.9 },
    ],
  },
  {
    name: 'Apple TV+',
    plans: [{ label: 'Mensal', amount: 24.9 }],
  },
  {
    name: 'Paramount+',
    plans: [
      { label: 'Essential', amount: 29.9 },
      { label: 'Premium', amount: 39.9 },
    ],
  },
  {
    name: 'Star+',
    plans: [{ label: 'Mensal', amount: 43.9 }],
  },
  {
    name: 'Globoplay',
    plans: [
      { label: 'Mensal', amount: 19.9 },
      { label: 'Anual (÷12)', amount: 13.25 },
    ],
  },
  {
    name: 'Deezer',
    plans: [
      { label: 'HiFi', amount: 34.9 },
      { label: 'Família', amount: 27.9 },
    ],
  },
  {
    name: 'Crunchyroll',
    plans: [
      { label: 'Fan', amount: 28.9 },
      { label: 'Mega Fan', amount: 35.9 },
    ],
  },
  {
    name: 'Outro',
    plans: [{ label: 'Definir valor', amount: 0 }],
  },
];
