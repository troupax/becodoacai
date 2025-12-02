
export type SizeKey = 'P' | 'M' | 'G' | 'XL';

export interface SizeOption {
  key: SizeKey;
  label: string;
  price: number;
  limit: number;
  description: string;
}

export type ConsumptionType = 'local' | 'takeaway' | 'delivery';

export type PreferenceType = 'moreAcai' | 'moreToppings' | null;

export type PaymentMethod = 'mbway' | 'money';

export interface CustomerInfo {
  name: string;
  contact: string;
  type: ConsumptionType;
  address: string;
}

export interface OrderState {
  size: SizeKey;
  toppings: string[];
  preference: PreferenceType;
  observations: string;
  paymentMethod: PaymentMethod;
  changeFor: string;
}
