import { Injectable } from '@angular/core';
import { PaymentMethod } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  getMethods(): PaymentMethod[] {
    return [
      { id: 'upi', label: 'UPI', type: 'UPI', maskedValue: 'ankit@upi' },
      { id: 'card', label: 'HDFC Credit Card', type: 'Card', maskedValue: '•••• 1824' },
      { id: 'wallet', label: 'Wallet', type: 'Wallet', maskedValue: 'Balance available' },
    ];
  }
}
