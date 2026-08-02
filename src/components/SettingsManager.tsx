"use client";

import { useState } from "react";
import { Card, CardHeader, Button } from "@/components/ui";
import {
  SETTINGS_TREE,
  buildBasisChildren,
  type SettingsNode,
  type StatsSettings,
} from "@/lib/settings";
import { useLang } from "@/components/Providers";

const nodeId = (n: SettingsNode) => `${n.group}.${n.key}`;

export function SettingsManager({
  initial,
  bases = [],
}: {
  initial: StatsSettings;
  bases?: { id: string; name: string }[];
}) {
  const { t } = useLang();
  const [settings, setSettings] = useState<StatsSettings>(initial);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getVal = (n: SettingsNode): boolean => {
    const v = (settings[n.group] as Record<string, boolean>)[n.key];
    // basisVis dinamik — kalit yo'q bo'lsa ko'rsatiladi (true)
    return v ?? n.group === "basisVis";
  };

  // basisTab bolalarini dinamik quramiz (asoslar bazadan)
  const childrenOf = (n: SettingsNode): SettingsNode[] | undefined =>
    n.group === "sections" && n.key === "basisTab"
      ? buildBasisChildren(bases)
      : n.children;

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleCheck(node: SettingsNode, checked: boolean) {
    setSettings((s) => ({
      ...s,
      [node.group]: { ...(s[node.group] as Record<string, boolean>), [node.key]: checked },
    }));
    setSaved(false);
    // Belgilanganda ichidagilar ko'rinsin (avtomatik ochiladi)
    if (childrenOf(node)?.length) {
      const id = nodeId(node);
      setExpanded((prev) => {
        const next = new Set(prev);
        if (checked) next.add(id);
        else next.delete(id);
        return next;
      });
    }
  }

  function setAll(open: boolean) {
    if (!open) {
      setExpanded(new Set());
      return;
    }
    const ids = new Set<string>();
    const walk = (nodes: SettingsNode[]) => {
      for (const n of nodes) {
        const ch = childrenOf(n);
        if (ch?.length) {
          ids.add(nodeId(n));
          walk(ch);
        }
      }
    };
    walk(SETTINGS_TREE);
    setExpanded(ids);
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Xatolik");
      } else {
        setSaved(true);
      }
    } catch {
      setError("Server xatosi");
    } finally {
      setSaving(false);
    }
  }

  function renderNode(node: SettingsNode, depth: number, parentOn: boolean) {
    const id = nodeId(node);
    const val = getVal(node);
    const children = childrenOf(node);
    const hasChildren = !!children?.length;
    const open = expanded.has(id);
    return (
      <div key={id}>
        <div
          className="flex items-center gap-1.5 rounded-md py-1 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          style={{ paddingLeft: depth * 22 + 4 }}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleExpand(id)}
              aria-label={open ? "collapse" : "expand"}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {open ? "−" : "+"}
            </button>
          ) : (
            <span className="inline-block h-5 w-5 shrink-0" />
          )}
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={val}
              disabled={!parentOn}
              onChange={(e) => handleCheck(node, e.target.checked)}
              className="h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-900"
            />
            <span
              className={
                (depth === 0
                  ? "font-medium text-slate-800 dark:text-slate-100"
                  : "text-slate-700 dark:text-slate-300") +
                (parentOn ? "" : " opacity-50")
              }
            >
              {t(node.labelKey)}
            </span>
            {hasChildren ? (
              <span className="text-[11px] text-slate-400">({node.children!.length})</span>
            ) : null}
          </label>
        </div>
        {hasChildren && open
          ? children!.map((c) => renderNode(c, depth + 1, val))
          : null}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
          {t("settings.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </div>

      <Card>
        <CardHeader
          title={t("settings.statsVisibility")}
          actions={
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAll(true)}
                className="rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {t("settings.expandAll")}
              </button>
              <button
                type="button"
                onClick={() => setAll(false)}
                className="rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {t("settings.collapseAll")}
              </button>
            </div>
          }
        />
        <div className="space-y-1 p-4">
          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
            {t("settings.statsVisibilityHint")}
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {SETTINGS_TREE.map((node) => renderNode(node, 0, true))}
          </div>

          <div className="flex items-center gap-3 pt-4">
            <Button onClick={save} disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
            {saved ? (
              <span className="text-sm text-green-600 dark:text-green-400">
                ✓ {t("settings.saved")}
              </span>
            ) : null}
            {error ? (
              <span className="text-sm text-red-600 dark:text-red-400">{error}</span>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
