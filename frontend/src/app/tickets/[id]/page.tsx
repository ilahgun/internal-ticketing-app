"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { getToken, getUser, logout } from "../../../lib/auth";
import type { TicketDetail, TicketStatus, User } from "../../../types";
import StatusBadge from "../../../components/StatusBadge";
import PriorityBadge from "../../../components/PriorityBadge";

const statusOptions: TicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "DONE",
  "REJECTED",
];

export default function TicketDetailPage() {
  const params = useParams();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<TicketStatus>("OPEN");
  const [assignedTo, setAssignedTo] = useState("");

  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setUser(getUser());
    fetchTicket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  async function fetchTicket() {
    try {
      setLoading(true);
      setError("");

      const data: TicketDetail = await apiFetch(`/tickets/${ticketId}`);

      setTicket(data);
      setStatus(data.status);
      setAssignedTo(data.assignedTo || "");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal mengambil detail ticket");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAddComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!comment.trim()) return;

    try {
      setCommentLoading(true);

      await apiFetch(`/tickets/${ticketId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          comment,
        }),
      });

      setComment("");
      fetchTicket();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal menambahkan komentar");
      }
    } finally {
      setCommentLoading(false);
    }
  }

  async function handleUpdateStatus() {
    try {
      setStatusLoading(true);

      await apiFetch(`/tickets/${ticketId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
        }),
      });

      fetchTicket();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal mengubah status");
      }
    } finally {
      setStatusLoading(false);
    }
  }

  async function handleAssignTicket() {
    if (!assignedTo.trim()) {
      setError("ID user assignee wajib diisi");
      return;
    }

    try {
      setAssignLoading(true);
      setError("");

      await apiFetch(`/tickets/${ticketId}/assign`, {
        method: "PATCH",
        body: JSON.stringify({
          assignedTo,
        }),
      });

      fetchTicket();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Gagal assign ticket");
      }
    } finally {
      setAssignLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-slate-600">Memuat detail ticket...</p>
      </main>
    );
  }

  if (!ticket) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-700 mb-4">Ticket tidak ditemukan.</p>
          <Link href="/tickets" className="text-blue-600 font-semibold">
            Kembali ke Ticket List
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Detail Ticket</h1>
          <p className="text-sm text-slate-500">
            Detail kendala, komentar, dan activity log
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

      <section className="max-w-6xl mx-auto p-6">
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 text-red-700 px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {ticket.title}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Dibuat oleh {ticket.creator?.name || "-"} pada{" "}
                    {new Date(ticket.createdAt).toLocaleString("id-ID")}
                  </p>
                </div>

                <StatusBadge status={ticket.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <InfoCard title="Kategori" value={ticket.category} />
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-2">Prioritas</p>
                  <PriorityBadge priority={ticket.priority} />
                </div>
                <InfoCard
                  title="Assignee"
                  value={ticket.assignee?.name || "-"}
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">
                  Deskripsi
                </p>
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {ticket.description}
                </p>
              </div>

              {ticket.attachmentUrl && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-slate-700 mb-2">
                    Attachment
                  </p>
                  <a
                    href={`${process.env.NEXT_PUBLIC_API_URL}${ticket.attachmentUrl}`}
                    target="_blank"
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Lihat Attachment
                  </a>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                Komentar
              </h3>

              <div className="space-y-4 mb-6">
                {ticket.comments.length === 0 ? (
                  <p className="text-slate-500 text-sm">Belum ada komentar.</p>
                ) : (
                  ticket.comments.map((item) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-lg p-4"
                    >
                      <div className="flex justify-between gap-3 mb-2">
                        <p className="font-semibold text-slate-800">
                          {item.user?.name || "-"}{" "}
                          <span className="text-xs text-slate-500">
                            ({item.user?.role})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(item.createdAt).toLocaleString("id-ID")}
                        </p>
                      </div>
                      <p className="text-slate-700">{item.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="space-y-3">
                <textarea
                  className="w-full min-h-28 rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Tulis komentar..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />

                <button
                  type="submit"
                  disabled={commentLoading}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {commentLoading ? "Mengirim..." : "Tambah Komentar"}
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            {isAdmin && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">
                  Admin Action
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Ubah Status
                    </label>
                    <select
                      className="w-full rounded-lg border border-slate-300 px-4 py-2"
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as TicketStatus)
                      }
                    >
                      {statusOptions.map((item) => (
                        <option key={item} value={item}>
                          {item.replace("_", " ")}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={handleUpdateStatus}
                      disabled={statusLoading}
                      className="w-full mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                      {statusLoading ? "Menyimpan..." : "Update Status"}
                    </button>
                  </div>

                  <div className="border-t border-slate-200 pt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Assign ke User ID
                    </label>
                    <input
                      className="w-full rounded-lg border border-slate-300 px-4 py-2"
                      placeholder="Masukkan ID user"
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                    />

                    <button
                      onClick={handleAssignTicket}
                      disabled={assignLoading}
                      className="w-full mt-3 px-4 py-2 rounded-lg bg-slate-800 text-white font-semibold hover:bg-slate-900 disabled:opacity-60"
                    >
                      {assignLoading ? "Menyimpan..." : "Assign Ticket"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                Activity Log
              </h3>

              <div className="space-y-4">
                {ticket.activities.length === 0 ? (
                  <p className="text-slate-500 text-sm">Belum ada aktivitas.</p>
                ) : (
                  ticket.activities.map((item) => (
                    <div
                      key={item.id}
                      className="border-l-4 border-blue-500 pl-4"
                    >
                      <p className="text-sm text-slate-700">{item.activity}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {item.user?.name || "-"} •{" "}
                        {new Date(item.createdAt).toLocaleString("id-ID")}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-lg p-4">
      <p className="text-xs text-slate-500 mb-1">{title}</p>
      <p className="font-semibold text-slate-800">{value}</p>
    </div>
  );
}
