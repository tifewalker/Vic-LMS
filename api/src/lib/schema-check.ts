import { admin } from "../supabase.js";
import { describeError } from "./errors.js";

/**
 * One probe per migration: a table or column that migration adds. If a probe fails, that
 * migration is not applied to the project in SUPABASE_URL, and routes that need it will 500.
 * Add a line here with every new migration. (20261111000000_batches has none: 20261112 drops its tables.)
 */
const probes: { migration: string; table: string; columns: string }[] = [
  { migration: "20261110000000_auth", table: "invitations", columns: "id" },
  { migration: "20261112000000_programmes_classes", table: "classes", columns: "id" },
  { migration: "20261113000000_content", table: "materials", columns: "id" },
  { migration: "20261114000000_moderation", table: "profiles", columns: "chat_muted" },
  { migration: "20261115000000_email_outbox", table: "email_queue", columns: "id" },
  { migration: "20261115000000_email_outbox", table: "email_log", columns: "status, error, provider" },
  { migration: "20261116000000_live_class", table: "classes", columns: "youtube_id, recording_id, live_mode" },
  { migration: "20261116000000_live_class", table: "live_messages", columns: "pinned, reply_to" },
  { migration: "20261116000000_live_class", table: "poll_votes", columns: "poll_id" },
  { migration: "20261124000000_compulsory_department_level", table: "programmes", columns: "is_compulsory" },
  { migration: "20261124000000_compulsory_department_level", table: "students", columns: "department, level" },
  { migration: "20261125000000_courses_phone_sex", table: "students", columns: "phone, sex" },
  { migration: "20261125000000_courses_phone_sex", table: "programmes", columns: "sort_order" },
  { migration: "20261125010000_one_course_outline", table: "programmes", columns: "outline" },
  { migration: "20261125010000_one_course_outline", table: "classes", columns: "topic" },
  { migration: "20261125020000_class_reminders", table: "push_subscriptions", columns: "id" },
  { migration: "20261125020000_class_reminders", table: "calendar_tokens", columns: "token" },
  { migration: "20261125020000_class_reminders", table: "classes", columns: "reminder_sent_at" },
  { migration: "20261130000000_phase1_timetable", table: "classes", columns: "facilitator" },
  { migration: "20261130000000_phase1_timetable", table: "class_tutors", columns: "class_id, tutor_id" },
  { migration: "20261202000000_class_attendance", table: "class_attendance", columns: "first_seen_at, last_seen_at, pings" },
];

/**
 * Checks at startup that the database has every migration this code needs, and logs a clear
 * message naming any that are missing. It does not stop the server: sign-in and other routes
 * still work, and the fix (applying the migration) needs no redeploy.
 */
export async function checkSchema(): Promise<boolean> {
  const missing = new Set<string>();
  for (const p of probes) {
    // A normal select (not a head/count query) so a failure carries Postgres's message.
    const { error } = await admin.from(p.table).select(p.columns).limit(0);
    if (error) {
      missing.add(p.migration);
      console.error(`[schema] ${p.table} (${p.columns}): ${describeError(error).message}`);
    }
  }
  if (missing.size === 0) return true;
  console.error(
    `[schema] The database is missing migration(s): ${[...missing].join(", ")}. ` +
      "Routes that use them will return 500. From api/, run: npx supabase db push",
  );
  return false;
}
