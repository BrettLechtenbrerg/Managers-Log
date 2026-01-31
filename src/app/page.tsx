"use client";

import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HelpButton } from "@/components/help/help-button";
import {
  ArrowLeft,
  PenLine,
  Search,
  Download,
  NotebookPen,
  Phone,
  Users,
  UserCheck,
  AlertTriangle,
  Lightbulb,
  MessageSquare,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────

interface LogEntry {
  id: string;
  timestamp: string; // ISO string
  name: string;
  category: string;
  content: string;
}

// ─── Constants ───────────────────────────────────────────────────────

const LOG_KEY = "managers-log-entries";
const NAME_KEY = "managers-log-last-name";
const PORTAL_URL = "https://masters-edge-portal.vercel.app";

const CATEGORIES = [
  { value: "phone-call", label: "Phone Call", icon: Phone, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300" },
  { value: "customer", label: "Customer Interaction", icon: UserCheck, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300" },
  { value: "staff", label: "Staff Interaction", icon: Users, color: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300" },
  { value: "incident", label: "Incident", icon: AlertTriangle, color: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300" },
  { value: "decision", label: "Decision", icon: Lightbulb, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300" },
  { value: "general", label: "General Note", icon: MessageSquare, color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatTimestamp(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDateGroup(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Component ───────────────────────────────────────────────────────

export default function ManagersLog() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState("general");
  const [content, setContent] = useState("");

  // Search / filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showForm, setShowForm] = useState(true);

  // Delete confirmation
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(LOG_KEY);
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch {
        setEntries([]);
      }
    }
    const savedName = localStorage.getItem(NAME_KEY);
    if (savedName) setName(savedName);
    setMounted(true);
  }, []);

  // Auto-save entries whenever they change
  useEffect(() => {
    if (mounted) {
      localStorage.setItem(LOG_KEY, JSON.stringify(entries));
    }
  }, [entries, mounted]);

  // Filtered + searched entries
  const filteredEntries = useMemo(() => {
    let result = entries;

    if (filterCategory !== "all") {
      result = result.filter((e) => e.category === filterCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.content.toLowerCase().includes(q) ||
          e.name.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }

    return result;
  }, [entries, filterCategory, searchQuery]);

  // Group entries by date
  const groupedEntries = useMemo(() => {
    const groups: { date: string; entries: LogEntry[] }[] = [];
    const sorted = [...filteredEntries].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    for (const entry of sorted) {
      const dateKey = new Date(entry.timestamp).toDateString();
      const existing = groups.find((g) => g.date === dateKey);
      if (existing) {
        existing.entries.push(entry);
      } else {
        groups.push({ date: dateKey, entries: [entry] });
      }
    }

    return groups;
  }, [filteredEntries]);

  const handleAddEntry = () => {
    if (!name.trim() || !content.trim()) return;

    const newEntry: LogEntry = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      name: name.trim(),
      category,
      content: content.trim(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    localStorage.setItem(NAME_KEY, name.trim());
    setContent("");
  };

  const handleDelete = (id: string) => {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
      return;
    }
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setConfirmDelete(null);
  };

  const handleExport = () => {
    const sorted = [...entries].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const lines = [
      "MANAGER'S LOG EXPORT",
      `Generated: ${new Date().toLocaleString()}`,
      `Total Entries: ${entries.length}`,
      "=".repeat(60),
      "",
    ];

    for (const entry of sorted) {
      const cat = CATEGORIES.find((c) => c.value === entry.category);
      lines.push(`[${formatTimestamp(entry.timestamp)}]`);
      lines.push(`Name: ${entry.name}`);
      lines.push(`Category: ${cat?.label || entry.category}`);
      lines.push(`${entry.content}`);
      lines.push("-".repeat(40));
      lines.push("");
    }

    lines.push("", "Manager's Log by Total Success AI");
    lines.push("Part of The Master's Edge Business Program");

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `managers-log-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!mounted) return null;

  const getCategoryInfo = (value: string) =>
    CATEGORIES.find((c) => c.value === value) || CATEGORIES[5];

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 dark:from-gray-950 dark:via-gray-900 dark:to-teal-950">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <a
            href={PORTAL_URL}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Portal</span>
          </a>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <Button variant="ghost" size="sm" className="gap-2" onClick={handleExport}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            )}
            <HelpButton />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/25">
                <NotebookPen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                  Manager&apos;s Log
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {entries.length} {entries.length === 1 ? "entry" : "entries"} recorded
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="sm:hidden"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? <ChevronUp className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}
            </Button>
          </div>

          {/* New Entry Form */}
          {showForm && (
            <Card className="shadow-md border-teal-200/50 dark:border-teal-800/50">
              <CardContent className="p-5 space-y-4">
                <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-teal-600" />
                  New Entry
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Brett"
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Notes
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What happened? Record the details..."
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        handleAddEntry();
                      }
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-400">
                    Press <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Cmd+Enter</kbd> to submit
                  </p>
                  <Button
                    onClick={handleAddEntry}
                    disabled={!name.trim() || !content.trim()}
                    className="bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-50"
                  >
                    <PenLine className="h-4 w-4 mr-2" />
                    Add Entry
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search + Filter */}
          {entries.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search entries..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 pl-10 pr-3 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Log Entries */}
          {entries.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <NotebookPen className="h-16 w-16 mx-auto text-gray-200 dark:text-gray-700 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Your log is empty
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
                  Start recording phone calls, customer interactions, staff
                  notes, and daily decisions. Every entry is saved permanently.
                </p>
              </CardContent>
            </Card>
          ) : filteredEntries.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Search className="h-10 w-10 mx-auto text-gray-200 dark:text-gray-700 mb-3" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  No matching entries
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Try a different search term or category filter.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {groupedEntries.map((group) => (
                <div key={group.date}>
                  {/* Date Header */}
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatDateGroup(group.entries[0].timestamp)}
                    </h3>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {group.entries.length} {group.entries.length === 1 ? "entry" : "entries"}
                    </span>
                  </div>

                  {/* Entries */}
                  <div className="space-y-3">
                    {group.entries.map((entry) => {
                      const catInfo = getCategoryInfo(entry.category);
                      const CatIcon = catInfo.icon;

                      return (
                        <Card key={entry.id} className="group">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${catInfo.color}`}>
                                  <CatIcon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                      {entry.name}
                                    </span>
                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${catInfo.color}`}>
                                      {catInfo.label}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                    {formatTimestamp(entry.timestamp)}
                                  </p>
                                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-wrap">
                                    {entry.content}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDelete(entry.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-400 shrink-0"
                                title={confirmDelete === entry.id ? "Click again to delete" : "Delete entry"}
                              >
                                <Trash2 className={`h-4 w-4 ${confirmDelete === entry.id ? "text-red-500" : ""}`} />
                              </button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-800">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Manager&apos;s Log by{" "}
              <span className="font-medium text-gray-500 dark:text-gray-400">
                Total Success AI
              </span>{" "}
              — All data saved locally in your browser. Auto-saves after every entry.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
