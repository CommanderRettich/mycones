"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { COUNTRIES } from "@/lib/checkout";
import { REQUEST_BRANDS, type RequestBrand, type RequestErrors } from "@/lib/request";
import { submitPriceListRequest } from "@/app/actions";
import { Field, inputClass } from "@/components/ui/Field";
import { TestModeNotice } from "@/components/ui/TestModeNotice";
import { track } from "@/lib/track";

export function RequestForm({ initialBrand, initialMessage = "" }: { initialBrand: RequestBrand; initialMessage?: string }) {
  const router = useRouter();
  const [brand, setBrand] = useState<RequestBrand>(initialBrand);
  const [errors, setErrors] = useState<RequestErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    const payload = {
      brand,
      company: get("company"),
      contactName: get("contactName"),
      email: get("email"),
      country: get("country"),
      message: get("message"),
      ageConfirmed: fd.get("ageConfirmed") === "on",
    };
    startTransition(async () => {
      setFormError(null);
      let res;
      try {
        res = await submitPriceListRequest(payload);
      } catch {
        setFormError("Connection problem, nothing was sent. Your details are kept, please try again.");
        return;
      }
      if (!res.ok) {
        setErrors(res.errors);
        return;
      }
      track("price_list_request", { brand });
      router.push(`/thank-you?type=request&ref=${encodeURIComponent(res.reference)}`);
    });
  }

  const label = REQUEST_BRANDS.find((b) => b.key === brand)?.label ?? "RAW";

  return (
    <>
    <h1 className="font-display text-3xl font-extrabold sm:text-[40px]">Request the {label} price list</h1>
    <p className="mt-2 text-[#555]">RAW and Hybrid are sold on request. Leave your business details and we send you the current list, usually the same day.</p>
    <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
      <TestModeNotice />
      <fieldset>
        <legend className="text-sm font-semibold">Brand</legend>
        <div className="mt-2 flex gap-2">
          {REQUEST_BRANDS.map((b) => (
            <button key={b.key} type="button" aria-pressed={brand === b.key} onClick={() => setBrand(b.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${brand === b.key ? "bg-ink text-white ring-ink" : "ring-black/20"}`}>
              {b.label}
            </button>
          ))}
        </div>
        {errors.brand && <p className="mt-1 text-sm text-cherry" role="alert">{errors.brand}</p>}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="company" label="Company" error={errors.company}>
          <input id="company" name="company" autoComplete="organization" aria-invalid={Boolean(errors.company)} className={inputClass} />
        </Field>
        <Field id="contactName" label="Contact person" error={errors.contactName}>
          <input id="contactName" name="contactName" autoComplete="name" aria-invalid={Boolean(errors.contactName)} className={inputClass} />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} className={inputClass} />
        </Field>
        <Field id="country" label="Country" error={errors.country}>
          <select id="country" name="country" defaultValue="" aria-invalid={Boolean(errors.country)} className={inputClass}>
            <option value="" disabled>Choose…</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="message" label="Message (optional)" error={errors.message}>
        <textarea id="message" name="message" rows={3} maxLength={1000} defaultValue={initialMessage} aria-invalid={Boolean(errors.message)} className={inputClass} />
      </Field>
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="ageConfirmed" className="mt-1 size-4 accent-cherry" aria-invalid={Boolean(errors.ageConfirmed)} />
          <span>I confirm that I am 18 or older and request for a registered business.</span>
        </label>
        {errors.ageConfirmed && <p className="mt-1 text-sm text-cherry" role="alert">{errors.ageConfirmed}</p>}
      </div>
      {formError && <p className="rounded-lg bg-cherry-soft p-3 text-sm text-cherry" role="alert">{formError}</p>}
      <button type="submit" disabled={pending} className="rounded-full bg-cherry px-6 py-3 font-semibold text-white hover:bg-cherry-dark disabled:opacity-60">
        {pending ? "Sending…" : "Request price list"}
      </button>
    </form>
    </>
  );
}
