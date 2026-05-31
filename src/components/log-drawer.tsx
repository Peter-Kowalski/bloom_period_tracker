"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { CravingChips } from "@/components/craving-chips";
import {
  FLOW_LEVELS,
  MOOD_EMOJIS,
  SYMPTOM_OPTIONS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { FoodDeliveryPlaceholder } from "@/components/food-delivery-placeholder";

export interface LogFormState {
  onPeriod: boolean;
  flowLevel: string | null;
  mood: number | null;
  symptoms: string[];
  cravings: string[];
  customCraving: string;
  notes: string;
}

interface LogDrawerProps {
  open: boolean;
  date: Date | null;
  form: LogFormState;
  onChange: (form: LogFormState) => void;
  onClose: () => void;
  onSave: () => void;
  saving?: boolean;
}

export function LogDrawer({
  open,
  date,
  form,
  onChange,
  onClose,
  onSave,
  saving,
}: LogDrawerProps) {
  const set = (patch: Partial<LogFormState>) =>
    onChange({ ...form, ...patch });

  const toggleSymptom = (id: string) => {
    set({
      symptoms: form.symptoms.includes(id)
        ? form.symptoms.filter((s) => s !== id)
        : [...form.symptoms, id],
    });
  };

  return (
    <AnimatePresence>
      {open && date && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed bottom-0 left-0 right-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-card p-5 shadow-2xl pb-[calc(5rem+env(safe-area-inset-bottom))]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Log for</h3>
                <p className="text-blush-deep font-semibold">
                  {format(date, "EEEE, MMM d")}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 hover:bg-blush/50"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              <section>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={form.onPeriod}
                    onChange={(e) => set({ onPeriod: e.target.checked })}
                    className="h-5 w-5 rounded accent-period"
                  />
                  <span className="font-medium">On my period today</span>
                </label>
                {form.onPeriod && (
                  <div className="mt-3 flex gap-2">
                    {FLOW_LEVELS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => set({ flowLevel: f.id })}
                        className={cn(
                          "rounded-xl px-3 py-1.5 text-sm border-2",
                          form.flowLevel === f.id
                            ? "border-period bg-period/10"
                            : "border-blush-deep/20"
                        )}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <p className="mb-2 text-sm font-medium text-muted">Mood</p>
                <div className="flex gap-2">
                  {MOOD_EMOJIS.map((emoji, i) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => set({ mood: i + 1 })}
                      className={cn(
                        "text-2xl rounded-xl p-2 transition-transform",
                        form.mood === i + 1 && "scale-125 bg-blush/60"
                      )}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <p className="mb-2 text-sm font-medium text-muted">Symptoms</p>
                <div className="flex flex-wrap gap-2">
                  {SYMPTOM_OPTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSymptom(s.id)}
                      className={cn(
                        "rounded-full px-3 py-1 text-sm border-2",
                        form.symptoms.includes(s.id)
                          ? "border-lavender-deep bg-lavender/60"
                          : "border-blush-deep/20"
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </section>

              <CravingChips
                selected={form.cravings}
                onChange={(cravings) => set({ cravings })}
                customCraving={form.customCraving}
                onCustomChange={(customCraving) => set({ customCraving })}
              />

              {(form.cravings.length > 0 || form.customCraving) && (
                <FoodDeliveryPlaceholder
                  cravingLabel={
                    form.customCraving ||
                    form.cravings.join(", ")
                  }
                />
              )}

              <section>
                <p className="mb-2 text-sm font-medium text-muted">
                  Notes (private unless you share)
                </p>
                <textarea
                  value={form.notes}
                  onChange={(e) => set({ notes: e.target.value })}
                  rows={2}
                  placeholder="How are you feeling?"
                  className="w-full rounded-2xl border-2 border-blush-deep/20 bg-background px-4 py-2 text-sm focus:border-blush-deep focus:outline-none"
                />
              </section>

              <Button
                className="w-full"
                size="lg"
                onClick={onSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save log"}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
