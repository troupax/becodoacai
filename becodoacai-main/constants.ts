import { SizeOption } from './types';

export const SIZES: SizeOption[] = [
  { key: 'P', label: 'P', price: 4.00, limit: 3, description: 'Até 3 acompanhamentos' },
  { key: 'M', label: 'M', price: 6.00, limit: 4, description: 'Até 4 acompanhamentos' },
  { key: 'G', label: 'G', price: 9.00, limit: 5, description: 'Até 5 acompanhamentos' },
  { key: 'XL', label: 'XL', price: 12.00, limit: 6, description: 'Até 6 acompanhamentos' },
];

export const TOPPINGS_LEFT = [
  "Banana",
  "Morango",
  "Granola",
  "Amendoim",
  "Paçoca",
  "Leite Condensado",
  "Leite Ninho",
  "Nutella",
  "Mel",
  "Cereal (Choc Pic)",
  "Fini (Gomas)"
];

export const TOPPINGS_RIGHT = [
  "Kiwi",
  "Uva",
  "M&M's",
  "Gotas de Chocolate",
  "Oreo",
  "Cobert. de Chocolate",
  "Cobert. de Morango",
  "Creme de Morango",
  "Creme de Baunilha",
  "Creme de Manga"
];

export const ALL_TOPPINGS = [...TOPPINGS_LEFT, ...TOPPINGS_RIGHT];