import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { findTutor, PHASE1 } from "./phase1-timetable.js";

test("Phase I: three sessions each Wednesday for six weeks, within 2 pm to 6 pm", () => {
  assert.equal(PHASE1.length, 18);
  for (let w = 1; w <= 6; w++) {
    const week = PHASE1.filter((s) => s.week === w);
    assert.deepEqual(
      week.map((s) => `${s.start}-${s.end}`),
      ["14:00-15:30", "15:45-17:15", "17:15-18:00"],
      `week ${w}`,
    );
  }
  assert.equal(new Set(PHASE1.map((s) => s.title)).size, 18, "titles are unique, so re-runs never duplicate a class");
  for (const s of PHASE1) assert.ok(s.facilitator.length <= 300 && s.title.length <= 200, s.title);
});

test("Phase I topics are all in the outline set by the migration", () => {
  const sql = readFileSync(new URL("../../supabase/migrations/20261130000000_phase1_timetable.sql", import.meta.url), "utf8");
  for (const s of PHASE1) if (s.topic) assert.ok(sql.includes(`'${s.topic}'`), s.topic);
});

test("findTutor matches names written differently, and never guesses", () => {
  const accounts = [
    { full_name: "Miss Ologunleko Yewande Bridget" },
    { full_name: "Durojaye Tomiwo.O." },
    { full_name: "Dr. Tope Oluwalade" },
    { full_name: "Engr. Olamigoke Akinlalu" },
  ];
  const name = (n: string) => findTutor(n, accounts)?.full_name ?? null;
  assert.equal(name("Miss Yewande Ologunleko"), "Miss Ologunleko Yewande Bridget");
  assert.equal(name("Mr. Durojaye Tomiwo Odun"), "Durojaye Tomiwo.O.");
  assert.equal(name("Dr. Temitope Oluwalade"), "Dr. Tope Oluwalade");
  assert.equal(name("Engr. Akinlalu Olamigoke"), "Engr. Olamigoke Akinlalu");
  assert.equal(name("Mr. Akinwale Ogunbameru"), null);
  assert.equal(name("Dr. A. I. Olutumise"), null);
  // Two accounts share a name word: no match rather than a wrong one.
  assert.equal(findTutor("Dr. Tope Oluwalade", [...accounts, { full_name: "Mrs. Bola Oluwalade" }]), null);
});
