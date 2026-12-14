"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [loadingProvider, setLoadingProvider] = useState<"google" | "github" | null>(null);

const handleOAuthLogin = async (provider: "google" | "github") => {
  setLoadingProvider(provider);

  try {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${backendUrl}/auth/${provider}`);

    if (!res.ok) {
      throw new Error(`Failed to get ${provider} authorization URL`);
    }

    const data: { url: string; state?: string } = await res.json();

    // Save state before leaving the page so you can verify it on callback
    if (data.state) {
      sessionStorage.setItem(`oauth_state_${provider}`, data.state);
    }

    if (data.url) {
      window.location.href = data.url;
    }
  } catch (err) {
    console.error("OAuth initiation error:", err);
    setLoadingProvider(null);
  }
};
  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 flex flex-col relative overflow-hidden selection:bg-sky-500/30">
      {/* Subtle Radial Blue Ambient Glow matching your hero background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(14, 165, 233, 0.12) 0%, rgba(7, 8, 10, 0) 60%)",
        }}
      />

      {/* Top Navigation Bar (Matches your screenshot) */}
      <header className="relative z-10 border-b border-zinc-800/80 bg-[#07080a]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:border-sky-400/40 transition-colors">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-lg tracking-tight leading-none text-white">
                OAuth<span className="text-sky-400">2.0</span>
              </div>
              <div className="text-xs text-zinc-500 mt-1">
                Implementation Playground
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/#flow" className="hover:text-white transition-colors">
              OAuth Flow
            </Link>
            <Link href="/#concepts" className="hover:text-white transition-colors">
              Concepts
            </Link>
          </nav>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121316] border border-zinc-800 hover:border-zinc-700 text-sm font-medium text-zinc-200 transition-colors"
          >
            <GitHubIcon className="w-4 h-4" />
            <span>GitHub</span>
          </a>
        </div>
      </header>

      {/* Main Centered Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Card Container matching your "Authorization Flow" card */}
          <div className="rounded-2xl bg-[#111215] border border-zinc-800/90 p-8 shadow-2xl shadow-black/50">
            {/* Header & Status Pill */}
            <div className="flex items-center justify-between mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <LockIcon className="w-3.5 h-3.5" />
                Client Authentication
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                OAuth 2.0
              </span>
            </div>

            <h1 className="text-2xl font-bold text-white tracking-tight">
              Sign in to <span className="text-sky-400">Playground</span>
            </h1>
            <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
              Select an Authorization Server below to initiate the{" "}
              <span className="text-zinc-200 font-medium">Authorization Code Flow</span>{" "}
              and inspect the token exchange.
            </p>

            {/* OAuth Provider Buttons */}
            <div className="mt-8 space-y-3.5">
              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={() => handleOAuthLogin("google")}
                disabled={loadingProvider !== null}
                className="w-full group relative flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#18191d] hover:bg-[#1e2025] border border-zinc-800 hover:border-sky-500/40 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                    <GoogleIcon className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-zinc-100 group-hover:text-white">
                      {loadingProvider === "google"
                        ? "Redirecting to Google..."
                        : "Continue with Google"}
                    </div>
                    <div className="text-xs text-zinc-500">
                      accounts.google.com • OpenID Connect
                    </div>
                  </div>
                </div>
                <ArrowRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* GitHub OAuth Button */}
              <button
                type="button"
                onClick={() => handleOAuthLogin("github")}
                disabled={loadingProvider !== null}
                className="w-full group relative flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#18191d] hover:bg-[#1e2025] border border-zinc-800 hover:border-sky-500/40 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-zinc-100">
                    <GitHubIcon className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-zinc-100 group-hover:text-white">
                      {loadingProvider === "github"
                        ? "Redirecting to GitHub..."
                        : "Continue with GitHub"}
                    </div>
                    <div className="text-xs text-zinc-500">
                      github.com/login/oauth • Scopes: read:user
                    </div>
                  </div>
                </div>
                <ArrowRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-zinc-800/80" />
              <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
                Flow Preview
              </span>
              <div className="h-px flex-1 bg-zinc-800/80" />
            </div>

            {/* Mini Educational Architecture Note matching your right-hand panel */}
            <div className="rounded-xl bg-[#0b0c0e] border border-zinc-800/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Client Stack</span>
                <span className="font-mono text-sky-400">Next.js + NestJS</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Grant Type</span>
                <span className="font-mono text-zinc-200">authorization_code</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">PKCE / State Protection</span>
                <span className="font-mono text-emerald-400">Enabled</span>
              </div>
            </div>
          </div>

          {/* Back Link */}
          <div className="text-center mt-6">
            <Link
              href="/"
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← Back to Authorization Flow Overview
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

/* --- Inline SVG Icons (No external icon library needed) --- */

function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}