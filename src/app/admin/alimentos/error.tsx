"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-4">
      <p className="text-destructive">{error.message}</p>
      <button onClick={reset} className="text-sm underline">Reintentar</button>
    </div>
  );
}
