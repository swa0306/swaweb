"use client";

import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { login } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
      <div><label htmlFor="password" className="label">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
      {state?.error && <p role="alert" className="rounded-xl bg-alert/10 p-3 text-sm text-alert">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? <Loader2 size={17} className="animate-spin" /> : <Lock size={16} />} Sign in</button>
    </form>
  );
}
