"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardHeader, Field, Input, Select, Badge } from "@/components/ui";
import { ROLES } from "@/lib/constants";
import { useLang } from "@/components/Providers";

interface UserRow {
  id: number;
  username: string;
  name: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export function UsersManager({
  initialUsers,
  currentUserId,
}: {
  initialUsers: UserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const { t, tv } = useLang();
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("VIEWER");

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, name, password, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t("common.add"));
        return;
      }
      setUsername("");
      setName("");
      setPassword("");
      setRole("VIEWER");
      router.refresh();
    } catch {
      setError("Server error");
    } finally {
      setCreating(false);
    }
  }

  async function patchUser(id: number, body: Record<string, unknown>) {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Error");
      return;
    }
    router.refresh();
  }

  async function resetPassword(id: number) {
    const pwd = prompt(t("users.resetPwd"));
    if (!pwd) return;
    if (pwd.length < 4) return;
    await patchUser(id, { password: pwd });
  }

  async function deleteUser(id: number) {
    if (!confirm(t("common.delete") + "?")) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Error");
      return;
    }
    router.refresh();
  }

  const thCls =
    "px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
          {t("users.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("users.subtitle")}
        </p>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
          {t("users.addTitle")}
        </h2>
        <form onSubmit={onCreate} className="grid grid-cols-1 gap-3 md:grid-cols-5 md:items-end">
          <Field label={t("auth.login")}>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="login" />
          </Field>
          <Field label={t("users.name")}>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t("auth.password")}>
            <Input value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label={t("users.role")}>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {tv(r.label)}
                </option>
              ))}
            </Select>
          </Field>
          <Button type="submit" disabled={creating}>
            {creating ? t("common.saving") : t("common.add")}
          </Button>
        </form>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        ) : null}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title={`${t("nav.users")} (${initialUsers.length})`} />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                <th className={thCls}>{t("auth.login")}</th>
                <th className={thCls}>{t("users.name")}</th>
                <th className={thCls}>{t("users.role")}</th>
                <th className={thCls}>{t("col.status")}</th>
                <th className={`${thCls} text-right`}>{t("col.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {initialUsers.map((u) => {
                const isSelf = String(u.id) === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">
                      {u.username}
                      {isSelf ? (
                        <span className="ml-2 text-xs text-slate-400">{t("users.you")}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{u.name}</td>
                    <td className="px-4 py-3">
                      <Badge color={u.role === "ADMIN" ? "blue" : "slate"}>
                        {tv(ROLES.find((r) => r.value === u.role)?.label || u.role)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.isActive ? (
                        <Badge color="green">{t("users.active")}</Badge>
                      ) : (
                        <Badge color="red">{t("users.blocked")}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          onClick={() => resetPassword(u.id)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {t("users.resetPwd")}
                        </button>
                        {!isSelf ? (
                          <>
                            <button
                              onClick={() => patchUser(u.id, { isActive: !u.isActive })}
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {u.isActive ? t("users.block") : t("users.activate")}
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-slate-800 dark:hover:bg-red-900/30"
                            >
                              {t("common.delete")}
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
