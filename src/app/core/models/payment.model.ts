export interface PaymentMethod {
  id: string;
  label: string;
  type: 'UPI' | 'Card' | 'Wallet';
  maskedValue: string;
}
