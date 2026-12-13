export function Field({
  id,
  label,
  error,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {hint && !error && <p className="mt-1 text-xs text-black/60">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-cherry" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-black/20 bg-white px-3 py-2 outline-none focus:border-cherry focus:ring-2 focus:ring-cherry/30 aria-[invalid=true]:border-cherry";
