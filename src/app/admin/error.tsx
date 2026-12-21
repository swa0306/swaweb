"use client";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6">
      <div className="glass max-w-md rounded-3xl p-8 text-center">
        <h1 className="text-2xl font-black">That didn&apos;t work</h1>
        <p className="mt-3 text-sm text-alert">{error.message.replace(/^Error: /, "")}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={reset} className="btn-primary btn-sm">Try again</button>
          <a href="/admin" className="btn-ghost btn-sm">Back to overview</a>
        </div>
      </div>
    </div>
  );
}
