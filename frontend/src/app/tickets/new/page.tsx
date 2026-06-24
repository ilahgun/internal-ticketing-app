"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { getToken, logout } from "../../../lib/auth";
import type { TicketCategory, TicketPriority } from "../../../types";

const categoryOptions: TicketCategory[] = [
  "HARDWARE",
  "SOFTWARE",
  "NETWORK",
  "ACCOUNT",
  "OTHER",
];

const priorityOptions: TicketPriority[] = ["LOW", "MEDIUM", "HIGH"];

export default function CreateTicketPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TicketCategory>("HARDWARE");
  const [priority, setPriority] = useState<TicketPriority>("LOW");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
    }
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("category", category);
      formData.append("priority", priority);
      formData.append("description", description);

      if (attachment) {
        formData.append("attachment", attachment);
      }

      await apiFetch("/tickets", {
        method: "POST",
        body: formData,
      });

      router.push("/tickets");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal membuat ticket");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Buat Ticket Baru</h1>
          <p className="text-sm text-slate-500">
            Buat laporan kendala internal perusahaan
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            Dashboard
          </Link>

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

      <section className="max-w-3xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Judul Ticket
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Contoh: Laptop tidak bisa connect WiFi"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Kategori
                </label>
                <select
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as TicketCategory)
                  }
                  required
                >
                  {categoryOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Prioritas
                </label>
                <select
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as TicketPriority)
                  }
                  required
                >
                  {priorityOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Deskripsi
              </label>
              <textarea
                className="w-full min-h-36 rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Jelaskan kendala secara detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Attachment
              </label>
              <input
                type="file"
                className="w-full rounded-lg border border-slate-300 px-4 py-2 bg-white"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setAttachment(file);
                }}
              />
              <p className="text-xs text-slate-500 mt-1">
                Opsional. Bisa upload gambar atau file pendukung.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <Link
                href="/tickets"
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
              >
                Batal
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Menyimpan..." : "Simpan Ticket"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
