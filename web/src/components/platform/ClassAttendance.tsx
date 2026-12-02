"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

type Row = {
  id: string;
  full_name: string;
  email: string;
  matric_no: string;
  level: number | null;
  department: string | null;
  joined: boolean;
  first_seen_at: string | null;
  last_seen_at: string | null;
  minutes: number;
};
type Data = { students: Row[]; joined: number; total: number };

const CHECK_IN_MS = 2 * 60 * 1000;
const time = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }) : "");

/**
 * Students: checks in on opening the class page and every 2 minutes while it is open and
 * visible. The API only records it around class time (15 minutes either side).
 */
export function useAttendanceCheckIn(classId: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const checkIn = () => {
      if (document.visibilityState === "visible") void api(`/student/classes/${classId}/attend`, { body: {} });
    };
    checkIn();
    const timer = window.setInterval(checkIn, CHECK_IN_MS);
    document.addEventListener("visibilitychange", checkIn);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", checkIn);
    };
  }, [classId, enabled]);
}

/** Tutors and admins: which students joined this class. Refreshes every minute. */
export function ClassAttendance({ classId }: { classId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const res = await api<Data>(`/tutor/classes/${classId}/attendance`);
    setBusy(false);
    if (res.ok) {
      setData(res.data);
      setError("");
    } else setError(res.error);
  }, [classId]);

  useEffect(() => {
    let cancelled = false;
    const run = () => api<Data>(`/tutor/classes/${classId}/attendance`).then((res) => !cancelled && (res.ok ? setData(res.data) : setError(res.error)));
    run();
    const timer = window.setInterval(run, 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [classId]);

  if (error && !data) return <Notice tone="error">{error}</Notice>;
  if (!data) return <SkeletonLines lines={4} />;

  const absent = data.students.filter((s) => !s.joined);
  const present = data.students.filter((s) => s.joined);

  return (
    <section aria-label="Attendance" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-serif text-ui-xl">
            {data.joined} of {data.total} students joined
          </p>
          <p className="mt-1 max-w-measure text-ui-xs text-ink-muted">
            A student counts as joined when they open this class page from 15 minutes before it starts to 15 minutes after it ends. Minutes are approximate. It updates every minute.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={load} loading={busy} loadingText="Refreshing…">
          Refresh
        </Button>
      </div>

      {present.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-left text-ui-sm">
            <caption className="sr-only">Students who joined</caption>
            <thead>
              <tr className="border-b border-line text-ui-xs text-ink-muted">
                <th scope="col" className="py-2 pr-4 font-semibold">Student</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Matric number</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Joined at</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Last seen</th>
                <th scope="col" className="py-2 font-semibold">About</th>
              </tr>
            </thead>
            <tbody>
              {present.map((s) => (
                <tr key={s.id} className="border-b border-line align-top">
                  <td className="py-2 pr-4">
                    <span className="font-semibold">{s.full_name}</span>
                    <span className="block text-ui-xs text-ink-muted">
                      {[s.level ? `${s.level} Level` : "", s.department ?? ""].filter(Boolean).join(", ")}
                    </span>
                  </td>
                  <td className="py-2 pr-4 tabular-nums">{s.matric_no}</td>
                  <td className="py-2 pr-4 tabular-nums">{time(s.first_seen_at)}</td>
                  <td className="py-2 pr-4 tabular-nums">{time(s.last_seen_at)}</td>
                  <td className="py-2 tabular-nums">{s.minutes} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-ui-sm text-ink-muted">No student has joined yet.</p>
      )}

      {absent.length ? (
        <details className="border-t border-line pt-4">
          <summary className="cursor-pointer text-ui-sm font-semibold">Not joined ({absent.length})</summary>
          <ul className="mt-3 space-y-1 text-ui-sm">
            {absent.map((s) => (
              <li key={s.id}>
                {s.full_name} <span className="text-ink-muted tabular-nums">{s.matric_no}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
