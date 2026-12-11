import { TEST_MODE } from "@/lib/site";

export function TestModeNotice() {
  if (!TEST_MODE) return null;
  return (
    <p className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900" role="note">
      <strong>Test mode:</strong> this form is checked, but nothing is sent. No email, no order, no payment.
    </p>
  );
}
