"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Icon } from "@/components/admin-shell";
import { PageHeading, Pill } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AdminUser } from "@/lib/admin-types";

export default function UsersPage() {
  const request = useAdminApi();
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [roleDrafts, setRoleDrafts] = useState<Record<string, "admin" | "user">>({});
  const [savingId, setSavingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      const result = await request<ApiListResponse<AdminUser>>("/api/users?limit=100&offset=0");
      setUsers(result.data);
      setTotal(result.pagination.total);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // The loader updates state only after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    let active = true;
    void request<{ data: { role: "superadmin" | "admin" | "user" } }>("/api/users/me")
      .then(({ data }) => {
        if (active) setIsSuperAdmin(data.role === "superadmin");
      })
      .catch((roleError: unknown) => {
        if (active) setError(roleError instanceof Error ? roleError.message : "Could not verify role permissions.");
      });
    return () => {
      active = false;
    };
  }, [request]);

  const visibleUsers = useMemo(() => users.filter((entry) => {
    const displayName = `${entry.firstName ?? ""} ${entry.lastName ?? ""} ${entry.username ?? ""} ${entry.primaryEmailAddress ?? ""}`;
    return displayName.toLowerCase().includes(search.toLowerCase());
  }), [users, search]);

  const adminCount = users.filter((entry) => entry.role === "admin" || entry.role === "superadmin").length;

  async function saveRole(entry: AdminUser) {
    const role = roleDrafts[entry.id];
    if (!role || role === entry.role) return;

    setSavingId(entry.id);
    setError("");
    try {
      const result = await request<{ data: AdminUser }>(`/api/users/${entry.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setUsers((current) => current.map((user) => user.id === entry.id ? result.data : user));
      setRoleDrafts((current) => {
        const next = { ...current };
        delete next[entry.id];
        return next;
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update this user's role.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow={`Clerk · ${total} accounts`}
        title="Users"
        description={isSuperAdmin
          ? "Review Clerk accounts and manage administrator roles."
          : "Review Clerk accounts. Only the super administrator can change roles."}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="admin-panel px-5 py-4"><p className="text-[10px] text-muted">Total accounts</p><p className="admin-display mt-1 text-2xl">{total}</p></div>
        <div className="admin-panel px-5 py-4"><p className="text-[10px] text-muted">Admins loaded</p><p className="admin-display mt-1 text-2xl">{adminCount}</p></div>
        <div className="admin-panel px-5 py-4"><p className="text-[10px] text-muted">Users loaded</p><p className="admin-display mt-1 text-2xl">{users.length}</p></div>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <section className="admin-panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#edf0e9] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <label className="relative w-full max-w-sm">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 w-full rounded-full border border-[#e2e5dc] bg-white pl-9 pr-4 text-xs outline-none focus:border-primary/40"
              placeholder="Search name or email..."
              aria-label="Search users"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">Account</th>
                <th className="px-4 py-4">Phone</th>
                <th className="px-4 py-4">Joined</th>
                <th className="px-4 py-4">Role</th>
                <th className="px-5 py-4 text-right">Manage role</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">Loading users…</td></tr>
              ) : visibleUsers.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">No users found.</td></tr>
              ) : visibleUsers.map((entry) => {
                const displayName = [entry.firstName, entry.lastName].filter(Boolean).join(" ") || entry.username || "Unnamed user";
                const isSelf = entry.id === currentUser?.id;
                const selectedRole = roleDrafts[entry.id] ?? entry.role;

                return (
                  <tr key={entry.id} className="text-xs">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#e7ede3] font-semibold text-primary">
                          {displayName.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U"}
                        </span>
                        <div>
                          <p className="font-semibold">{displayName}</p>
                          <p className="mt-1 text-[10px] text-muted">{entry.primaryEmailAddress ?? entry.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-muted">{entry.primaryPhoneNumber ?? "—"}</td>
                    <td className="px-4 py-4 text-muted">{formatDate(entry.createdAt)}</td>
                    <td className="px-4 py-4">
                      <Pill tone={entry.role === "admin" || entry.role === "superadmin" ? "green" : "neutral"}>{entry.role}</Pill>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {entry.role === "superadmin" ? (
                        <span className="text-[10px] font-semibold text-primary">Protected super admin</span>
                      ) : isSelf ? (
                        <span className="text-[10px] text-muted">Your role</span>
                      ) : !isSuperAdmin ? (
                        <span className="text-[10px] text-muted">Super admin only</span>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <select
                            value={selectedRole}
                            onChange={(event) => setRoleDrafts((current) => ({
                              ...current,
                              [entry.id]: event.target.value as "admin" | "user",
                            }))}
                            className="h-9 rounded-lg border border-[#e2e5dc] bg-white px-2 text-[10px]"
                            aria-label={`Role for ${displayName}`}
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void saveRole(entry)}
                            disabled={selectedRole === entry.role || savingId === entry.id}
                            className="rounded-lg bg-primary px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-40"
                          >
                            {savingId === entry.id ? "Saving…" : "Save"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf0e9] px-5 py-4 text-[10px] text-muted">
          Showing {visibleUsers.length} of {total} accounts (first 100 loaded)
        </div>
      </section>
    </div>
  );
}
