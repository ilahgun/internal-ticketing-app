"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { getToken, getUser, logout } from "../../lib/auth";
import type { DashboardSummary, User } from "../../types";

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setUser(getUser());
    fetchSummary();
  }, []);

  async function fetchSummary() {
    try {
      setLoading(true);
      const data = await apiFetch("/dashboard/summary");
      setSummary(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal mengambil data dashboard");
      }
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-slate-600">Memuat dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Internal Ticketing App
          </h1>
          <p className="text-sm text-slate-500">
            {user?.name} - {user?.role}
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/tickets"
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            Ticket List
          </Link>

          <button
            onClick={logout}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-slate-500 mt-1">
            Ringkasan status ticket berdasarkan role login.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 text-red-700 px-4 py-3">
            {error}
          </div>
        )}

        {summary && summary.role === "ADMIN" && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card title="Total Ticket" value={summary.total} />
            <Card title="Open" value={summary.open || 0} />
            <Card title="In Progress" value={summary.inProgress || 0} />
            <Card title="Done" value={summary.done || 0} />
            <Card title="Rejected" value={summary.rejected || 0} />
          </div>
        )}

        {summary && summary.role === "USER" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card title="Total Ticket Saya" value={summary.total} />
            <Card title="Ticket Berjalan" value={summary.running || 0} />
            <Card title="Ticket Selesai" value={summary.done || 0} />
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <Link
            href="/tickets"
            className="px-5 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
          >
            Lihat Semua Ticket
          </Link>

          <Link
            href="/tickets/new"
            className="px-5 py-3 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
          >
            Buat Ticket Baru
          </Link>
        </div>
      </section>
    </main>
  );
}

function Card({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <p className="text-sm text-slate-500">{title}</p>
      <h3 className="text-3xl font-bold text-slate-900 mt-2">{value}</h3>
    </div>
  );
}
