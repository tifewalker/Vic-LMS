/**
 * Schedules the Phase I timetable (phase1-timetable.ts) in the main course, and attaches tutor
 * accounts to the classes that name them (matched by name, see findTutor).
 *
 *   pnpm schedule:phase1 --start 2026-12-09          shows what it would do (nothing is saved)
 *   pnpm schedule:phase1 --start 2026-12-09 --yes    saves it
 *   pnpm schedule:phase1 --yes                       only attaches tutors (run after creating them)
 *
 * --start is the Week 1 Wednesday; weeks 2 to 6 follow on the next five Wednesdays. Safe to run
 * again: a class with the same title and start time is not created twice, and tutors already
 * attached stay as they are.
 */
import { attachClassTutors } from "../routes/programmes.js";
import { admin } from "../supabase.js";
import { findTutor, PHASE1, sessionDescription } from "./phase1-timetable.js";

const args = process.argv.slice(2);
const write = args.includes("--yes");
const startArg = args[args.indexOf("--start") + 1];
const start = args.includes("--start") ? startArg : null;

if (start !== null) {
  const d = new Date(`${start}T12:00:00+01:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start ?? "") || Number.isNaN(d.getTime())) {
    console.error("Give the Week 1 date as --start YYYY-MM-DD.");
    process.exit(1);
  }
  if (d.getUTCDay() !== 3) {
    console.error(`${start} is not a Wednesday. Lectures hold on Wednesdays.`);
    process.exit(1);
  }
}

const { data: course, error: courseError } = await admin.from("programmes").select("id, title, outline").eq("is_active", true).order("sort_order").limit(1).maybeSingle();
if (courseError || !course) {
  console.error("Could not find the main course.", courseError?.message ?? "");
  process.exit(1);
}
const outline = new Set<string>(course.outline ?? []);
for (const s of PHASE1) {
  if (s.topic && !outline.has(s.topic)) {
    console.error(`"${s.topic}" is not in the course outline. Apply migration 20261130000000_phase1_timetable first.`);
    process.exit(1);
  }
}
console.log(`${write ? "Saving" : "Dry run (add --yes to save)"}: ${course.title}`);

/** "2026-12-09" plus whole days, in Nigeria time (UTC+1, no daylight saving). */
function at(day: string, weeks: number, time: string): string {
  const base = new Date(`${day}T${time}:00+01:00`);
  return new Date(base.getTime() + weeks * 7 * 24 * 60 * 60 * 1000).toISOString();
}

if (start) {
  const { data: existing } = await admin.from("classes").select("title, starts_at").eq("programme_id", course.id);
  const have = new Set((existing ?? []).map((c) => `${c.title}|${new Date(c.starts_at).toISOString()}`));
  let created = 0;
  for (const s of PHASE1) {
    const starts_at = at(start, s.week - 1, s.start);
    const ends_at = at(start, s.week - 1, s.end);
    const when = new Date(starts_at).toLocaleString("en-GB", { timeZone: "Africa/Lagos", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    if (have.has(`${s.title}|${starts_at}`)) {
      console.log(`  already there  Week ${s.week}  ${when}  ${s.title}`);
      continue;
    }
    console.log(`  ${write ? "create" : "would create"}   Week ${s.week}  ${when}  ${s.title}`);
    if (!write) continue;
    const { error } = await admin.from("classes").insert({
      programme_id: course.id,
      title: s.title,
      description: sessionDescription(s),
      starts_at,
      ends_at,
      topic: s.topic,
      facilitator: s.facilitator,
    });
    if (error) {
      console.error(`Could not create "${s.title}": ${error.message}`);
      process.exit(1);
    }
    created++;
  }
  if (write) console.log(`Created ${created} class${created === 1 ? "" : "es"}.`);
}

// Attach tutor accounts by name to every Phase I class that names them.
const { data: tutorProfiles } = await admin.from("profiles").select("id, full_name").eq("role", "tutor");
const accounts = tutorProfiles ?? [];
const matched = new Map<string, string>(); // timetable name -> account name, for the report
const { data: classes } = await admin.from("classes").select("id, title").eq("programme_id", course.id);
const missing = new Set<string>();
let attached = 0;
for (const s of PHASE1) {
  const ids: string[] = [];
  for (const n of s.tutors) {
    const account = findTutor(n, accounts);
    if (!account) missing.add(n);
    else {
      ids.push(account.id);
      matched.set(n, account.full_name);
    }
  }
  if (!ids.length) continue;
  for (const c of (classes ?? []).filter((c) => c.title === s.title)) {
    if (!write) {
      attached += ids.length;
      continue;
    }
    const n = await attachClassTutors(c.id, course.id, ids);
    if (typeof n !== "number") {
      console.error(`${c.title}: ${n.error}`);
      process.exit(1);
    }
    attached += n;
  }
}
for (const [n, a] of matched) console.log(`  ${n} (timetable) = ${a} (account)`);
console.log(`Tutor links ${write ? "made or confirmed" : "to make"}: ${attached}.`);
if (missing.size) console.log(`No tutor account (or more than one possible) for: ${[...missing].join("; ")}.`);
