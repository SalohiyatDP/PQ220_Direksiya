"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardHeader, Field, Input, Select, Badge } from "@/components/ui";
import { ROLES, roleLabel } from "@/lib/constants";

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
        setError(data.error || "Qo'shishda xatolik");
        return;
      }
      setUsername("");
      setName("");
      setPassword("");
      setRole("VIEWER");
      router.refresh();
    } catch {
      setError("Serverga ulanishda xatolik");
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
      alert(data.error || "Xatolik");
      return;
    }
    router.refresh();
  }

  async function resetPassword(id: number) {
    const pwd = prompt("Yangi parolni kiriting (kamida 4 ta belgi):");
    if (!pwd) return;
    if (pwd.length < 4) {
      alert("Parol juda qisqa");
      return;
    }
    await patchUser(id, { password: pwd });
    alert("Parol yangilandi");
  }

  async function deleteUser(id: number) {
    if (!confirm("Foydalanuvchi o'chirilsinmi?")) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Xatolik");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Yangi foydalanuvchi qo'shish
        </h2>
        <form onSubmit={onCreate} className="grid grid-cols-1 gap-3 md:grid-cols-5 md:items-end">
          <Field label="Login">
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="login"
            />
          </Field>
          <Field label="Ism-familiya">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="F.I.O."
            />
          </Field>
          <Field label="Parol">
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parol"
            />
          </Field>
          <Field label="Rol">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Field>
          <Button type="submit" disabled={creating}>
            {creating ? "Qo'shilmoqda..." : "Qo'shish"}
          </Button>
        </form>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title={`Ro'yxat (${initialUsers.length})`} />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Login
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Ism-familiya
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Rol
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Holati
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600">
                  Amallar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialUsers.map((u) => {
                const isSelf = String(u.id) === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {u.username}
                      {isSelf ? (
                        <span className="ml-2 text-xs text-slate-400">
                          (siz)
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{u.name}</td>
                    <td className="px-4 py-3">
                      <Badge color={u.role === "ADMIN" ? "blue" : "slate"}>
                        {roleLabel(u.role)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.isActive ? (
                        <Badge color="green">Faol</Badge>
                      ) : (
                        <Badge color="red">Bloklangan</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          onClick={() => resetPassword(u.id)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Parol
                        </button>
                        {!isSelf ? (
                          <>
                            <button
                              onClick={() =>
                                patchUser(u.id, { isActive: !u.isActive })
                              }
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {u.isActive ? "Bloklash" : "Faollashtirish"}
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              O'chirish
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
