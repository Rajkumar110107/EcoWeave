"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  roleKey: string;
  isActive: boolean;
  isSuspended: boolean;
  suspensionReason: string;
  isVerifiedAccount: boolean;
  approvalStatus: string;
  emailVerified: boolean;
  createdAt: string;
  recentEvents: Array<{ id: string; event: string; createdAt: string }>;
};

export function AdminUsersClient({
  users,
  currentAdminId,
}: {
  users: AdminUserDTO[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [selected, setSelected] = useState<AdminUserDTO | null>(null);

  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("STUDENT");
  const [editActive, setEditActive] = useState(true);
  const [editSuspended, setEditSuspended] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState("");
  const [editVerified, setEditVerified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.roleKey !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && (!u.isActive || u.isSuspended)) return false;
      if (statusFilter === "INACTIVE" && u.isActive) return false;
      if (statusFilter === "SUSPENDED" && !u.isSuspended) return false;
      if (dateFilter && u.createdAt.slice(0, 10) < dateFilter) return false;
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.roleKey.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, query, roleFilter, statusFilter, dateFilter]);

  const openManage = (u: AdminUserDTO) => {
    setSelected(u);
    setEditName(u.name);
    setEditRole(u.roleKey);
    setEditActive(u.isActive);
    setEditSuspended(u.isSuspended);
    setSuspensionReason(u.suspensionReason);
    setEditVerified(u.isVerifiedAccount);
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    const res = await fetch(`/api/admin/users/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        roleKey: editRole,
        isActive: editActive,
        isSuspended: editSuspended,
        suspensionReason: editSuspended ? suspensionReason : "",
        isVerifiedAccount: editVerified,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    if (!res.ok) {
      setFeedback({ type: "error", text: body.error ?? "Update failed." });
    } else {
      setFeedback({ type: "success", text: body.message ?? "Updated." });
      setSelected(null);
      router.refresh();
    }
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-border bg-surface p-4">
        <div className="relative min-w-[210px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, or role..."
            className="w-full rounded-lg border border-border bg-background py-2 pr-3 pl-9 text-xs text-espresso"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso">
          <option value="ALL">All Roles</option>
          <option value="STUDENT">Student</option>
          <option value="MENTOR">Mentor</option>
          <option value="AMBASSADOR">Ambassador</option>
          <option value="PARTNER">Partner</option>
          <option value="ADMIN">Admin</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso">
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
      </div>

      {feedback && !selected && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                <th className="py-3 pr-4">User</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Verified</th>
                <th className="py-3 pr-4">Joined</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-secondary">
                    No users match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-espresso">{u.name || "—"}</p>
                      <p className="text-xs text-secondary">{u.email}</p>
                    </td>
                    <td className="py-4 pr-4 font-mono text-xs text-primary">{u.roleKey}</td>
                    <td className="py-4 pr-4">
                      {u.isSuspended ? (
                        <StatusBadge status="REJECTED" />
                      ) : u.isActive ? (
                        <StatusBadge status="APPROVED" />
                      ) : (
                        <StatusBadge status="ARCHIVED" />
                      )}
                    </td>
                    <td className="py-4 pr-4 text-xs text-secondary">
                      {u.isVerifiedAccount || u.emailVerified ? "Verified" : "Pending"}
                    </td>
                    <td className="py-4 pr-4 text-xs text-secondary">{formatDate(u.createdAt)}</td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openManage(u)}
                        className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelected(null)} className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]" />
          <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
            <div className="mb-4 flex items-start justify-between border-b border-border pb-4">
              <div>
                <h2 className="font-serif text-[1.7rem] font-semibold text-espresso">Manage Account</h2>
                <p className="text-xs text-secondary">{selected.email}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border">
                <X className="h-4 w-4" />
              </button>
            </div>

            {feedback?.type === "error" && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-2 text-xs text-[#6B271D]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Display Name</label>
                <input required value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Assigned Role</label>
                <select
                  disabled={selected.id === currentAdminId}
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso disabled:opacity-60"
                >
                  <option value="STUDENT">Student</option>
                  <option value="MENTOR">Mentor</option>
                  <option value="AMBASSADOR">Student Ambassador</option>
                  <option value="PARTNER">Industry Partner</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-background p-4 text-xs">
                <label className="flex items-center gap-2 font-medium text-espresso">
                  <input type="checkbox" disabled={selected.id === currentAdminId} checked={editActive} onChange={(e) => setEditActive(e.target.checked)} className="h-4 w-4 accent-[#5E442F]" />
                  <span>Account Active</span>
                </label>
                <label className="flex items-center gap-2 font-medium text-espresso">
                  <input type="checkbox" checked={editVerified} onChange={(e) => setEditVerified(e.target.checked)} className="h-4 w-4 accent-[#5E442F]" />
                  <span>Organization / Mentor Verified</span>
                </label>
                <label className="flex items-center gap-2 font-medium text-[#7D2E22]">
                  <input type="checkbox" disabled={selected.id === currentAdminId} checked={editSuspended} onChange={(e) => setEditSuspended(e.target.checked)} className="h-4 w-4 accent-[#8E3B2E]" />
                  <span>Suspend Account</span>
                </label>
                {editSuspended && (
                  <textarea
                    required
                    rows={2}
                    value={suspensionReason}
                    onChange={(e) => setSuspensionReason(e.target.value)}
                    placeholder="Record reason for suspension..."
                    className="mt-2 w-full rounded-lg border border-[#8E3B2E]/40 bg-surface px-3 py-2 text-xs text-espresso"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70">
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>

            {selected.recentEvents.length > 0 && (
              <div className="mt-5 border-t border-border pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Recent Account Activity</p>
                <ul className="space-y-1.5 text-xs">
                  {selected.recentEvents.map((ev) => (
                    <li key={ev.id} className="flex justify-between rounded bg-background px-3 py-1.5">
                      <span className="font-mono text-primary">{ev.event}</span>
                      <span className="text-secondary">{formatDate(ev.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
