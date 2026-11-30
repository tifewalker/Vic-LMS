"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { ClassItem } from "@/lib/types";

type Tutor = NonNullable<ClassItem["tutors"]>[number];
type Option = { id: string; full_name: string; email: string };

/**
 * The tutor accounts that teach one class. Attaching a tutor also adds them to the course, so
 * they can open it; they get the class reminder and see it on their timetable. Admins only.
 */
export function ClassTutors({ classId, initial }: { classId: string; initial: Tutor[] }) {
  const toast = useToast();
  const [tutors, setTutors] = useState<Tutor[]>(initial);
  const [options, setOptions] = useState<Option[] | null>(null);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api<{ tutors: Option[] }>(`/admin/classes/${classId}/tutor-options`).then((res) => (res.ok ? setOptions(res.data.tutors) : setError(res.error)));
  }, [classId, tutors]);

  async function add() {
    if (!choice) return;
    setBusy("add");
    const res = await api<{ tutors: Tutor[] }>(`/admin/classes/${classId}/tutors`, { body: { tutor_ids: [choice] } });
    setBusy("");
    if (!res.ok) return toast(res.error, "error");
    setTutors(res.data.tutors);
    setChoice("");
    toast("Tutor attached to this class.");
  }

  async function remove(t: Tutor) {
    setBusy(t.id);
    const res = await api<{ tutors: Tutor[] }>(`/admin/classes/${classId}/tutors/${t.id}`, { method: "DELETE" });
    setBusy("");
    if (!res.ok) return toast(res.error, "error");
    setTutors(res.data.tutors);
    toast(`${t.full_name} is no longer attached to this class.`);
  }

  return (
    <section aria-labelledby="class-tutors-title" className="mt-12 max-w-2xl border-t border-line pt-6">
      <h2 id="class-tutors-title" className="text-ui-md font-semibold">
        Tutors for this class
      </h2>
      <p className="mt-1 text-ui-sm text-ink-muted">Attached tutors can open the course, get the reminder an hour before and see the Zoom link.</p>

      {tutors.length ? (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {tutors.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <span className="font-semibold">{t.full_name}</span>
                <span className="block text-ui-xs text-ink-muted">
                  {t.tutor_id} · {t.email}
                </span>
              </span>
              <Button size="sm" variant="quiet" onClick={() => remove(t)} loading={busy === t.id} loadingText="Removing…">
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-ui-sm text-ink-muted">No tutor accounts attached yet.</p>
      )}

      {error ? (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      ) : options && !options.length ? (
        <p className="mt-4 text-ui-sm text-ink-muted">
          {tutors.length ? "Every tutor account is attached." : "There are no tutor accounts yet. Create them on the Users page first."}
        </p>
      ) : options ? (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <SelectField label="Add a tutor" value={choice} onChange={(e) => setChoice(e.target.value)} className="min-w-64">
            <option value="">Choose a tutor</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.full_name} ({o.email})
              </option>
            ))}
          </SelectField>
          <Button onClick={add} disabled={!choice} loading={busy === "add"} loadingText="Attaching…">
            Attach
          </Button>
        </div>
      ) : null}
    </section>
  );
}
