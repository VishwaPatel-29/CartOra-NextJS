"use client";

import { useEffect, useState } from "react";

type AdminUserRow = {
  _id: string;
  name: string;
  email: string;
  role: string;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/users");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Unable to load users");
        if (active) setUsers(data.users || []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load users");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="h-64 animate-pulse rounded-3xl bg-white" />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
          Accounts Directory
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35]">
          Users
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Registered customers and administrators on Cartora.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-3xl border border-[#e7e5dc] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="bg-[#faf9f5] text-[11px] uppercase tracking-wider text-[#64748b]">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Orders</th>
                <th className="px-6 py-4">Total Order Value</th>
                <th className="px-6 py-4">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-[#64748b]"
                  >
                    No registered users yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u._id}
                    className="border-t border-[#f0eee6] text-sm"
                  >
                    <td className="px-6 py-4 font-bold text-[#173f35]">
                      {u.name}
                    </td>
                    <td className="px-6 py-4 text-[#64748b]">{u.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          u.role === "ADMIN"
                            ? "bg-[#173f35] text-white"
                            : "bg-[#e8f0e9] text-[#173f35]"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#17251c]">
                      {u.orderCount}
                    </td>
                    <td className="px-6 py-4 font-bold text-[#173f35]">
                      ₹{Number(u.totalSpent || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 text-xs text-[#64748b]">
                      {new Date(u.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
