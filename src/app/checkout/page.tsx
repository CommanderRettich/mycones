import type { Metadata } from "next";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout · MyCones" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">Order request</h1>
      <p className="mt-2 max-w-2xl text-black/70">
        B2B only. Your order goes to our sales team as a request; you receive an invoice after confirmation.
        No payment is taken on this site.
      </p>
      <CheckoutForm />
    </div>
  );
}
