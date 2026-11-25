"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginResponse = {
  error?: string;
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        let message = "Invalid credentials";
        try {
          const data = (await response.json()) as LoginResponse;
          if (typeof data.error === "string" && data.error.length > 0) {
            message = data.error;
          }
        } catch {
          // Keep the generic message when the body is not JSON.
        }
        setError(message);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-[#1C1C1E] px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E53935]">
            Ghadir
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#EDEDED]">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm text-[#9A9A9F]">
            Enter your credentials to manage the site.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-6 shadow-2xl shadow-black/40 sm:p-8"
        >
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-xs font-medium uppercase tracking-wider text-[#9A9A9F]"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-11 rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none"
            />
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <label
              htmlFor="password"
              className="text-xs font-medium uppercase tracking-wider text-[#9A9A9F]"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              className="h-11 rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-[#E53935]/40 bg-[#E53935]/10 px-3 py-2 text-sm text-[#FFB088]"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-[#E53935] text-sm font-semibold text-white transition-colors hover:bg-[#F25C5C] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
