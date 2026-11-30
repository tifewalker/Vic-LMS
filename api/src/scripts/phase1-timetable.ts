/**
 * Phase I timetable (virtual), from "TIMETABLE WITH BREAK2.docx" shared by the client on
 * 30 November 2026: six Wednesdays, 2 pm to 6 pm Nigeria time. Each week has two 90-minute live
 * blocks with a 15-minute break (3:30 to 3:45 pm, not scheduled as a class) and a final 45 minutes
 * for practical guides, quizzes and attendance sign-off.
 *
 * `topic` must match a course outline entry (migration 20261130000000_phase1_timetable).
 * `tutors` are the people named on the timetable; once a tutor account exists with that name,
 * schedule-phase1 attaches it to the class.
 */

export type Phase1Session = {
  week: number;
  start: string; // "HH:MM", Nigeria time
  end: string;
  title: string;
  topic: string | null;
  facilitator: string;
  tutors: string[];
  content: string;
  task: string;
};

const QUIZ = { start: "17:15", end: "18:00" };
const FIRST = { start: "14:00", end: "15:30" };
const SECOND = { start: "15:45", end: "17:15" };
const ME = "M&E Officer";
const LEADS = "Crystal Entrepreneurship Centre Programme Coordinator, OAUSTECH Liaison Officer, M&E Officer";

export const PHASE1: Phase1Session[] = [
  // Week 1: Orientation and Entrepreneurial Mindset
  {
    week: 1,
    ...FIRST,
    title: "Programme Orientation and Onboarding",
    topic: null,
    facilitator: LEADS,
    tutors: [],
    content:
      "Programme objectives and 26-week structure (6 virtual and 20 physical weeks); timetable, attendance, conduct, assessment and certification; virtual-learning procedures; device requirements (laptop mandatory); pre-test. Formation of mixed 100L and 200L Venture Teams (peer mentoring).",
    task: "Pre-test completed; Venture Teams registered (team name and leader).",
  },
  {
    week: 1,
    ...SECOND,
    title: "ENT 101 / ENT 201: Entrepreneurship and Business Strategy (Part 1)",
    topic: "Entrepreneurship and Business Strategy",
    facilitator: "Dr. Temitope Oluwalade",
    tutors: ["Dr. Temitope Oluwalade"],
    content: "Entrepreneurial mindset, creativity and risk; opportunity recognition; Nigerian SME landscape; business ethics; from idea to strategy.",
    task: "Each team picks a business idea and states the problem it solves and for whom.",
  },
  {
    week: 1,
    ...QUIZ,
    title: "Week 1 Quiz and Attendance Sign-off",
    topic: null,
    facilitator: ME,
    tutors: [],
    content: "Online quiz on Week 1 content; attendance and LMS log check; session recordings shared.",
    task: "Quiz completed; attendance recorded.",
  },

  // Week 2: Finance, Bookkeeping and ICT
  {
    week: 2,
    ...FIRST,
    title: "ENT 101 / ENT 201: Entrepreneurship and Business Strategy (Part 2): Financial Literacy and Bookkeeping",
    topic: "Entrepreneurship and Business Strategy",
    facilitator: "Dr. Temitope Oluwalade (2:00 to 2:30 pm), Mr. Akinwale Ogunbameru (2:30 to 3:30 pm)",
    tutors: ["Dr. Temitope Oluwalade", "Mr. Akinwale Ogunbameru"],
    content:
      "2:00 to 2:30 pm: personal and business finance, budgeting, saving, separating personal and business money. 2:30 to 3:30 pm: costing and pricing, break-even, income and expense records, simple cash book (basic bookkeeping).",
    task: "Personal budget, product costing sheet and first cash-book entries for the team venture.",
  },
  {
    week: 2,
    ...SECOND,
    title: "ENT 103 / ENT 203: Information Technology (ICT)",
    topic: "Information Technology (ICT)",
    facilitator: "Dr. Opeyemi Daramola",
    tutors: ["Dr. Opeyemi Daramola"],
    content: "Digital foundations: productivity suites, cloud storage and collaboration, file management, professional email and communication.",
    task: "Shared team workspace created; first costing sheet stored and shared online.",
  },
  {
    week: 2,
    ...QUIZ,
    title: "Week 2 Quiz and Attendance Sign-off",
    topic: null,
    facilitator: ME,
    tutors: [],
    content: "Online quiz on financial literacy, bookkeeping and ICT.",
    task: "Quiz completed; attendance recorded.",
  },

  // Week 3: Marketing and Emerging Tech
  {
    week: 3,
    ...FIRST,
    title: "ENT 102 / ENT 202: Digital Marketing",
    topic: "Digital Marketing",
    facilitator: "Miss Yewande Ologunleko",
    tutors: ["Miss Yewande Ologunleko"],
    content:
      "Customer identification and segmentation; market research and surveys; marketing mix; brand identity; social media and digital promotion; selling basics.",
    task: "Mini market survey plan, brand name and tagline, and first campaign idea.",
  },
  {
    week: 3,
    ...SECOND,
    title: "ENT 105 / ENT 205: Emerging Technologies (Blockchain, IoT)",
    topic: "Emerging Technologies (Blockchain, IoT)",
    facilitator: "Engr. Dayo Oguntuase",
    tutors: ["Engr. Dayo Oguntuase"],
    content:
      "Overview of blockchain and digital payments (uses, risks, scams); Internet of Things in agriculture, retail and smart business; spotting opportunities in new technology.",
    task: "One emerging-technology opportunity linked to the team venture.",
  },
  {
    week: 3,
    ...QUIZ,
    title: "Week 3 Quiz and Attendance Sign-off",
    topic: null,
    facilitator: ME,
    tutors: [],
    content: "Online quiz on marketing and emerging technologies.",
    task: "Quiz completed; attendance recorded.",
  },

  // Week 4: Safe and Smart: Cybersecurity and AI
  {
    week: 4,
    ...FIRST,
    title: "ENT 106 / ENT 206: Cyber Security and Data Protection",
    topic: "Cyber Security and Data Protection",
    facilitator: "Engr. Dayo Oguntuase",
    tutors: ["Engr. Dayo Oguntuase"],
    content:
      "Cyber threats, phishing and scams; passwords and two-factor authentication; protecting customer and business data; safe digital payments; data-protection basics.",
    task: "Business cyber-hygiene and data-protection checklist.",
  },
  {
    week: 4,
    ...SECOND,
    title: "ENT 107 / ENT 207: Artificial Intelligence (AI) and Machine Learning",
    topic: "Artificial Intelligence (AI) and Machine Learning",
    facilitator: "Engr. Kayode Akeredolu",
    tutors: ["Engr. Kayode Akeredolu"],
    content:
      "AI, machine learning and generative AI concepts; strengths and limits; prompt design; AI for content, customer service, research and planning; responsible and ethical use.",
    task: "Team prompt library (at least 5 business prompts).",
  },
  {
    week: 4,
    ...QUIZ,
    title: "AI Practical Guide and Attendance Sign-off",
    topic: "Artificial Intelligence (AI) and Machine Learning",
    facilitator: "Engr. Kayode Akeredolu, M&E Officer",
    tutors: ["Engr. Kayode Akeredolu"],
    content: "Guided hands-on use of AI tools on the team's venture (30 minutes); online quiz on Week 4 content.",
    task: "AI-assisted draft of the venture description or pitch.",
  },

  // Week 5: Drone Foundations and Data
  {
    week: 5,
    ...FIRST,
    title: "ENT 108 / ENT 208: Drone Technology (Part 1)",
    topic: "Drone Technology",
    facilitator: "Engr. Akinlalu Olamigoke",
    tutors: ["Engr. Akinlalu Olamigoke"],
    content:
      "Introduction to drones: history, types, components, batteries and sensors; NCAA requirements, permits, no-fly zones, privacy, insurance and safety; commercial uses in agriculture, mapping, security and media.",
    task: "Drone component and regulation notes; one drone-based service idea per team.",
  },
  {
    week: 5,
    ...SECOND,
    title: "ENT 104 / ENT 204: Data Analytics",
    topic: "Data Analytics",
    facilitator: "Dr. A. I. Olutumise",
    tutors: ["Dr. A. I. Olutumise"],
    content:
      "Types and sources of data; collection tools (Google Forms, KoboToolbox); data quality; cleaning and organising data; introduction to Excel analytics, pivot tables and charts.",
    task: "Survey data from Week 3 cleaned and organised.",
  },
  {
    week: 5,
    ...QUIZ,
    title: "Data Analytics Practical Guide and Attendance Sign-off",
    topic: "Data Analytics",
    facilitator: "Dr. A. I. Olutumise, Engr. Kayode Akeredolu (practical support), M&E Officer",
    tutors: ["Dr. A. I. Olutumise", "Engr. Kayode Akeredolu"],
    content: "Guided Excel practical on the team's survey data (30 minutes); online quiz on Week 5 content.",
    task: "One chart of customer insight produced in Excel.",
  },

  // Week 6: Showcase and Phase I Review
  {
    week: 6,
    ...FIRST,
    title: "ENT 108 / ENT 208: Drone Technology (Part 2): Practical Guide",
    topic: "Drone Technology",
    facilitator: "Engr. Akinlalu Olamigoke (2:00 to 2:30 pm), Mr. Durojaye Tomiwo Odun (2:30 to 3:30 pm)",
    tutors: ["Engr. Akinlalu Olamigoke", "Mr. Durojaye Tomiwo Odun"],
    content:
      "2:00 to 2:30 pm: flight fundamentals, pre-flight checks and safety. 2:30 to 3:30 pm: live demonstrations (take-off, hover, landing, camera use) and simulator or video walk-through; questions and answers.",
    task: "Demonstration log; drone safety and readiness checklist for the physical phase.",
  },
  {
    week: 6,
    ...SECOND,
    title: "Entrepreneurship Showcase and Phase I Review",
    topic: null,
    facilitator: `${LEADS}, course tutors (panel)`,
    tutors: [],
    content:
      "Venture Team mini-pitches that combine finance, marketing, digital, data, AI, security, emerging-tech and drone ideas; panel feedback; post-test; review of virtual learning; briefing on the physical phase (laptop, safety, grouping).",
    task: "Venture pitch and one-page venture summary; post-test completed.",
  },
  {
    week: 6,
    ...QUIZ,
    title: "Phase I Assessment and Attendance Sign-off",
    topic: null,
    facilitator: ME,
    tutors: [],
    content: "Self-paced Phase I assessment (including drone theory quiz); readiness confirmation for transition to physical training.",
    task: "Phase I assessment submitted; readiness confirmed.",
  },
];

const TITLES = new Set(["dr", "mr", "mrs", "miss", "ms", "engr", "prof"]);

/** The name words that identify a person: no titles, initials or punctuation. "Durojaye Tomiwo.O." gives durojaye, tomiwo. */
export function nameWords(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !TITLES.has(w));
}

/**
 * The account for a name on the timetable. Names are written differently in different places
 * ("Dr. Temitope Oluwalade" on the timetable, "Dr. Tope Oluwalade" on the account; surname first
 * or last), so an account matches when it shares a name word of four or more letters. A name
 * that matches more than one account matches none, so nobody is attached to the wrong class.
 */
export function findTutor<T extends { full_name: string }>(timetableName: string, accounts: T[]): T | null {
  const words = new Set(nameWords(timetableName).filter((w) => w.length >= 4));
  const hits = accounts.filter((a) => nameWords(a.full_name).some((w) => words.has(w)));
  return hits.length === 1 ? hits[0] : null;
}

/** The class description: what is covered, then the Venture Team task. */
export const sessionDescription = (s: Phase1Session) => `${s.content}\n\nVenture Team task: ${s.task}`;
