import { Router, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { env } from "../env.js";
import { createAccount } from "../lib/accounts.js";
import { normaliseMatric, parseIdentifier, studentPassword } from "../lib/identifier.js";
import { one } from "../lib/invites.js";
import { validateRows } from "../lib/rows.js";
import { requireAuth } from "../middleware/auth.js";
import { admin, anonClient } from "../supabase.js";
import { enrolInAllCourses } from "./programmes.js";

export const authRouter = Router();

const LOGIN_ERROR = "Incorrect details. Check them and try again, or ask the programme admin to reset your password.";
const TOO_MANY = { error: "Too many attempts. Please wait a few minutes and try again." };

// Production limits are strict. Locally everyone shares one address (::1), so allow far more.
const LIMIT_FACTOR = env.NODE_ENV === "production" ? 1 : 25;

const byIp = (limit: number) =>
  rateLimit({ windowMs: 15 * 60 * 1000, limit: limit * LIMIT_FACTOR, standardHeaders: "draft-8", legacyHeaders: false, message: TOO_MANY });

const loginByIdentifier = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8 * LIMIT_FACTOR,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: TOO_MANY,
  keyGenerator: (req) => `id:${String(req.body?.identifier ?? "").trim().toLowerCase()}`,
});

type Account = { id: string; email: string; status: string; role: string };

/** Resolves an email, matric number or tutor ID to the account's email, status and role. */
async function resolveIdentifier(raw: string): Promise<Account | null> {
  const id = parseIdentifier(raw);
  if (!id) return null;
  if (id.kind === "email") {
    const { data } = await admin.from("profiles").select("id, email, status, role").eq("email", id.value).maybeSingle();
    return data;
  }
  const table = id.kind === "tutor_id" ? "tutors" : "students";
  const { data } = await admin
    .from(table)
    .select("profile:profiles!inner(id, email, status, role)")
    .eq(id.kind, id.value)
    .maybeSingle();
  return data ? (one(data.profile) as Account | null) : null;
}

async function profileSummary(userId: string) {
  const { data } = await admin.from("profiles").select("role, full_name").eq("id", userId).single();
  return data;
}

/* POST /auth/login */
const loginBody = z.object({ identifier: z.string().min(1).max(200), password: z.string().min(1).max(200) });

authRouter.post("/login", byIp(30), loginByIdentifier, async (req, res) => {
  const body = loginBody.safeParse(req.body);
  if (!body.success) return res.status(401).json({ error: LOGIN_ERROR });

  const account = await resolveIdentifier(body.data.identifier);
  if (!account || account.status !== "active") return res.status(401).json({ error: LOGIN_ERROR });

  const signIn = (password: string) => anonClient().auth.signInWithPassword({ email: account.email, password });
  let { data, error } = await signIn(body.data.password);
  // Students' first password is their matric number, stored uppercase without spaces. Accept it
  // typed the way the matric login is (any case, stray spaces) by trying the normalised form once,
  // whether they log in with their matric number or their email.
  // A number shorter than 6 characters is stored padded (see studentPassword).
  const stored = studentPassword(normaliseMatric(body.data.password));
  if ((error || !data.session) && account.role === "student" && stored !== body.data.password) {
    ({ data, error } = await signIn(stored));
  }
  if (error || !data.session) return res.status(401).json({ error: LOGIN_ERROR });

  res.json({ session: data.session, profile: await profileSummary(data.user.id) });
});

/* ---------- Student self-registration (no email is sent) ---------- */

/* GET /auth/programmes: the active courses and their outlines, shown on the registration form.
   Every student is enrolled in all of them. Public. */
authRouter.get("/programmes", byIp(60), async (_req, res) => {
  const { data, error } = await admin.from("programmes").select("id, title, outline").eq("is_active", true).order("sort_order").order("title");
  if (error) return res.status(500).json({ error: "Could not load the courses." });
  res.json({ programmes: data });
});

const MATRIC_CHARS = /^[A-Z0-9/.\-]+$/;
const registerBody = z.object({
  full_name: z.string().max(200),
  email: z.string().max(254),
  matric_no: z.string().max(100),
  department: z.string().max(200),
  level: z.union([z.number(), z.string()]),
  phone: z.string().max(40),
  sex: z.string().max(20),
});

/**
 * POST /auth/register: a student creates their own account. It is active at once; the
 * password is the matric number, or the registration number for 100 Level students who have
 * no matric number yet. They are enrolled in every active course. Students on one campus
 * network share an address, so the per-address limit is generous.
 */
authRouter.post("/register", byIp(40), async (req, res) => {
  const body = registerBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Fill in every field and try again." });

  const { valid, errors } = validateRows([body.data]);
  if (errors.length) return res.status(400).json({ error: errors[0].messages.join(" ") });
  const row = valid[0];
  if (!MATRIC_CHARS.test(row.matric_no)) {
    return res.status(400).json({ error: "Matric or registration number can only contain letters, numbers and the characters / - ." });
  }
  if (!row.phone) return res.status(400).json({ error: "Enter your phone number." });
  if (!row.sex) return res.status(400).json({ error: "Choose your sex." });
  if (!row.department) return res.status(400).json({ error: "Enter your department." });
  if (row.level === null) return res.status(400).json({ error: "Choose your level." });

  const { data: taken } = await admin.from("students").select("profile_id").eq("matric_no", row.matric_no).maybeSingle();
  if (taken) {
    return res
      .status(409)
      .json({ error: "This matric or registration number is already registered. Log in instead, or contact the programme team if it is not yours." });
  }

  const created = await createAccount({ role: "student", ...row, password: studentPassword(row.matric_no) });
  if (!created.ok) {
    const dup = /already/i.test(created.reason);
    return res.status(dup ? 409 : 500).json({ error: dup ? `${created.reason} Log in instead.` : "Could not create your account. Please try again." });
  }

  // The account exists even if an enrolment fails; the admin can enrol them from the admin pages.
  let enrolled = true;
  try {
    enrolled = await enrolInAllCourses([created.profileId]);
  } catch {
    enrolled = false;
  }

  res.status(201).json({ full_name: row.full_name, email: row.email, matric_no: row.matric_no, enrolled });
});

/* GET /me: the signed-in user's profile and role (also mounted at /me) */
export const meHandler: RequestHandler = async (req, res) => {
  const p = req.profile!;
  const [{ data: student }, { data: tutor }] = await Promise.all([
    admin.from("students").select("matric_no").eq("profile_id", p.id).maybeSingle(),
    admin.from("tutors").select("tutor_id").eq("profile_id", p.id).maybeSingle(),
  ]);
  res.json({ profile: { ...p, matric_no: student?.matric_no ?? null, tutor_id: tutor?.tutor_id ?? null } });
};

authRouter.get("/me", requireAuth, meHandler);
