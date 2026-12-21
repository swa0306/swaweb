import { Background } from "@/components/fx";
import { LoginForm } from "./login-form";
import { supabaseConfigured } from "@/lib/supabase/server";
import { ShieldAlert } from "lucide-react";

export const metadata = { title: "Owner sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  const configured = supabaseConfigured();
  return (
    <main className="relative grid min-h-screen place-items-center px-4">
      <Background />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-electric text-xl font-black shadow-glow">SP</span>
          <h1 className="mt-5 text-3xl font-black">Owner sign in</h1>
          <p className="mt-1 text-sm text-muted">Private dashboard — authorised access only.</p>
        </div>
        {!configured ? (
          <div className="glass rounded-3xl p-6 text-sm"><p className="flex items-center gap-2 font-semibold text-amber-200"><ShieldAlert size={18} /> Supabase isn&apos;t connected yet</p>
            <p className="mt-2 text-muted">Add <code className="text-white">NEXT_PUBLIC_SUPABASE_URL</code>, <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and <code className="text-white">SUPABASE_SERVICE_ROLE_KEY</code> to <code className="text-white">.env.local</code>, run the SQL migrations, then restart. See the README.</p></div>
        ) : (
          <div className="glass glow-border rounded-3xl p-7">
            {error === "forbidden" && <p role="alert" className="mb-4 rounded-xl bg-alert/10 p-3 text-sm text-alert">That account isn&apos;t authorised for the dashboard.</p>}
            <LoginForm next={next ?? ""} />
          </div>
        )}
      </div>
    </main>
  );
}
