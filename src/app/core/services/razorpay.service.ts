import { Injectable } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';

export interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  orderId: string;
  name: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', handler: (response: { error: { description: string } }) => void): void;
}

interface RazorpayConstructor {
  new (options: Record<string, unknown>): RazorpayInstance;
}

declare const Razorpay: RazorpayConstructor | undefined;

@Injectable({ providedIn: 'root' })
export class RazorpayService {
  private scriptLoaded = false;

  openCheckout(options: RazorpayCheckoutOptions): Observable<RazorpaySuccessResponse> {
    return from(this.loadScript().then(() => this.launchCheckout(options)));
  }

  private loadScript(): Promise<void> {
    if (this.scriptLoaded && typeof Razorpay !== 'undefined') {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay="true"]');
      if (existing) {
        existing.addEventListener('load', () => {
          this.scriptLoaded = true;
          resolve();
        });
        existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay checkout')));
        if (typeof Razorpay !== 'undefined') {
          this.scriptLoaded = true;
          resolve();
        }
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.dataset['razorpay'] = 'true';
      script.onload = () => {
        this.scriptLoaded = true;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Razorpay checkout'));
      document.body.appendChild(script);
    });
  }

  private launchCheckout(options: RazorpayCheckoutOptions): Promise<RazorpaySuccessResponse> {
    if (typeof Razorpay === 'undefined') {
      return Promise.reject(new Error('Razorpay checkout is unavailable'));
    }

    return new Promise((resolve, reject) => {
      const instance = new Razorpay({
        key: options.key,
        amount: options.amount,
        currency: options.currency,
        name: options.name,
        description: options.description,
        order_id: options.orderId,
        prefill: options.prefill,
        theme: { color: '#e23744' },
        handler: (response: RazorpaySuccessResponse) => resolve(response),
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled')),
        },
      });

      instance.on('payment.failed', (response) => {
        reject(new Error(response.error?.description ?? 'Payment failed'));
      });

      instance.open();
    });
  }
}
