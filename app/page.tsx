"use client";

import Link from "next/link";
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();

  return (
    <main className="min-h-screen bg-slate-900 text-white flex flex-col justify-between p-8 md:p-16">
      {/* Header / Nav */}
      <header className="flex justify-between items-center max-w-6xl mx-auto w-full">
        <h1 className="text-2xl font-bold tracking-wider text-blue-500">
          🚗 LaTimp Auto
        </h1>

        <div className="flex items-center gap-4">
          {!isLoaded ? (
            <div className="h-9 w-24 bg-slate-800 animate-pulse rounded-lg" />
          ) : !isSignedIn ? (
            <SignInButton mode="modal">
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition cursor-pointer">
                Autentificare
              </button>
            </SignInButton>
          ) : (
            <>
              <Link
                href="/dashboard"
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium px-4 py-2 rounded-lg border border-slate-700 transition"
              >
                Panou de control
              </Link>
              <UserButton />
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto text-center my-16">
        <span className="bg-blue-500/10 text-blue-400 text-sm font-semibold px-4 py-1.5 rounded-full border border-blue-500/20">
          Garajul tău virtual inteligent
        </span>
        
        <h2 className="text-4xl md:text-6xl font-extrabold mt-6 leading-tight">
          Toate documentele și reviziile mașinii tale, <span className="text-blue-500">la timp.</span>
        </h2>
        
        <p className="text-slate-400 text-lg md:text-xl mt-6 max-w-2xl mx-auto">
          Uită de grijile amenzilor sau de ITP/RCA expirat. Monitorizează-ți actele și mentenanța auto într-un singur loc intuitiv.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
          {!isSignedIn ? (
            <SignUpButton mode="modal">
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-blue-600/30 transition cursor-pointer">
                Încearcă gratuit
              </button>
            </SignUpButton>
          ) : (
            <Link
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-blue-600/30 transition"
            >
              Mergi la Mașinile Mele ➔
            </Link>
          )}

          <a 
            href="#features" 
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-6 py-3 rounded-xl border border-slate-700 transition"
          >
            Află mai multe
          </a>
        </div>
      </section>

      {/* Feature Badges */}
      <section id="features" className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto w-full my-8">
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
          <div className="text-3xl mb-3">📅</div>
          <h3 className="font-bold text-lg mb-1">Alerte Acte</h3>
          <p className="text-slate-400 text-sm">Notificări automate înainte să-ți expire ITP, RCA sau Rovinieta.</p>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
          <div className="text-3xl mb-3">🔧</div>
          <h3 className="font-bold text-lg mb-1">Jurnal Mentenanță</h3>
          <p className="text-slate-400 text-sm">Păstrează istoricul schimbului de ulei, plăcuțe de frână și piese.</p>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
          <div className="text-3xl mb-3">🟢</div>
          <h3 className="font-bold text-lg mb-1">Status Intuitiv</h3>
          <p className="text-slate-400 text-sm">Vezi dintr-o privire starea mașinii tale prin coduri de culori simple.</p>
        </div>
      </section>
    </main>
  );
}