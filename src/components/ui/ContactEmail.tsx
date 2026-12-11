import { TEST_MODE } from "@/lib/site";

/** In test mode the address is shown but not linked, so no mail leaves the preview by accident. */
export function ContactEmail({ email, className }: { email: string; className?: string }) {
  if (TEST_MODE) return <span className={className}>{email}</span>;
  return (
    <a href={`mailto:${email}`} className={className}>
      {email}
    </a>
  );
}
