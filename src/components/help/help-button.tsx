"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { HelpCircle, PenLine, Search, Download, Lightbulb, NotebookPen, Sparkles } from "lucide-react";

const steps = [
  {
    icon: PenLine,
    color: "from-teal-500 to-cyan-600",
    title: "Step 1: Add an Entry",
    subtitle: "Quick and simple",
    description:
      "Enter your name (it's remembered for next time), pick a category like Phone Call or Staff Interaction, type your notes, and hit Add Entry. The timestamp is added automatically.",
    tip: "Entries auto-save to your browser instantly. No save button needed — your data is never lost.",
  },
  {
    icon: Search,
    color: "from-cyan-500 to-blue-600",
    title: "Step 2: Search & Filter",
    subtitle: "Find anything instantly",
    description:
      "Use the search bar to find entries by keyword, name, or content. Filter by category to see only phone calls, customer interactions, staff notes, etc.",
    tip: "The search checks entry content, person names, and categories — so you can find anything fast.",
  },
  {
    icon: Download,
    color: "from-emerald-500 to-teal-600",
    title: "Step 3: Export Anytime",
    subtitle: "Your records, your data",
    description:
      "Click Export to download your entire log as a text file. Great for backups, sharing with your team, or keeping records for HR and compliance purposes.",
    tip: "Pro tip: Export regularly as a backup. The text file includes all timestamps, names, categories, and notes.",
  },
];

export function HelpButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" size="sm" className="gap-2" onClick={() => setOpen(true)}>
        <HelpCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Help</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
                <NotebookPen className="w-4 h-4 text-white" />
              </div>
              Manager&apos;s Log Guide
            </DialogTitle>
            <DialogDescription>
              Document every decision, interaction, and win. Your searchable business diary.
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto flex-1 -mx-6 px-6 space-y-4 py-4">
            <div className="rounded-lg bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/40 dark:to-cyan-950/40 border border-teal-200 dark:border-teal-800 p-5 space-y-3">
              <h3 className="font-semibold text-teal-900 dark:text-teal-100 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Your Business Memory
              </h3>
              <p className="text-sm text-teal-800 dark:text-teal-200">
                The Manager&apos;s Log is your team&apos;s shared record — phone calls, customer
                interactions, staff conversations, incidents, and daily decisions. Every entry is
                timestamped and saved permanently. Nothing gets lost, forgotten, or disputed.
              </p>
            </div>

            {steps.map((step, index) => (
              <div key={index} className="rounded-lg border p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg bg-gradient-to-br ${step.color} flex items-center justify-center shrink-0`}
                  >
                    <step.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.subtitle}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{step.description}</p>
                <div className="flex items-start gap-2 rounded-md bg-amber-50 dark:bg-amber-950/30 p-3">
                  <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-800 dark:text-amber-200">{step.tip}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <Button onClick={() => setOpen(false)} className="w-full bg-teal-600 hover:bg-teal-700">
              Got it!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
