"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const data = await api(`/api/admin/users${params}`);
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(load, 350);
    return () => clearTimeout(timer);
  }, [load]);

  async function changeRole(targetUser, role) {
    if (!window.confirm(`Change ${targetUser.name}'s role to ${role}?`)) return;
    try {
      const data = await api(`/api/admin/users/${targetUser.id}/role`, {
        method: "PATCH",
        body: { role },
      });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function toggleBlock(targetUser) {
    const action = targetUser.isBlocked ? "Unblock" : "Block";
    if (!window.confirm(`${action} ${targetUser.name}?`)) return;
    try {
      const data = await api(`/api/admin/users/${targetUser.id}/block`, {
        method: "PATCH",
        body: { isBlocked: !targetUser.isBlocked },
      });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading && users.length === 0) return <LoadingState message="Loading users…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">All Users</h1>
      <p className="mt-1 text-sm text-gray-500">Change roles or block users. Blocked users cannot log in.</p>

      <input
        className="input mt-5 max-w-sm"
        placeholder="Search by name or email…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="mt-6">
        {users.length === 0 ? (
          <EmptyState title="No users found" message="No user matches your search." />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => {
                  const isSelf = currentUser && u.id === currentUser.id;
                  return (
                    <tr key={u.id} className={u.isBlocked ? "bg-red-50/50" : ""}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-gray-900">{u.name}{isSelf && " (you)"}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          className="input !w-auto !py-1.5 capitalize"
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => changeRole(u, e.target.value)}
                        >
                          <option value="player">Player</option>
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.isBlocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`}>
                          {u.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => toggleBlock(u)}
                          disabled={isSelf}
                          className={u.isBlocked ? "btn-primary !px-4 !py-1.5" : "btn-danger !py-1.5"}
                        >
                          {u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
