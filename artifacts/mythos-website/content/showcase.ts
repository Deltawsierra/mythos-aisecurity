/**
 * Showcase page (/showcase): the two owner-supplied films, chapters, transcripts
 * and stills. Transcripts are taken from each film's own captions and on-screen
 * titles. The stills are frames of After Hours, which shows the real console
 * with an invented company's data. Replaced films need a new file name: the
 * host caches assets for an hour.
 */
import type { FilmChapter } from "@/components/media/Film";

export interface FilmEntry {
  id: string;
  name: string;
  src: string;
  poster: string;
  /** Seconds. */
  length: number;
  description: string;
  chapters?: FilmChapter[];
  transcript: { heading?: string; text: string }[];
}

export const AFTER_HOURS: FilmEntry = {
  id: "after-hours",
  name: "After Hours",
  src: "/assets/film/after-hours-showcase-v1.mp4",
  poster: "/assets/film/after-hours-poster.webp",
  length: 461,
  description:
    "One night at Halvern Foods: Athena tests an office assistant, Achilles holds an action for approval, and SPINE keeps the signed record. The company is invented; the screens are the real product.",
  chapters: [
    { at: 10, title: "The phone rings at 2:30" },
    { at: 46, title: "Agents on the other side" },
    { at: 108, title: "The console: Athena at work" },
    { at: 177, title: "The report your team receives" },
    { at: 225, title: "Achilles at the gate" },
    { at: 290, title: "Pause, stand down, terminate" },
    { at: 313, title: "SPINE keeps the record" },
    { at: 350, title: "Minotaur tests our own engines" },
  ],
  transcript: [
    { heading: "The night shift", text: "Half past two in the morning. The phone rings. It sounds exactly like your director. What can your AI do when no one is watching? AI agents no longer just answer. They read. They send. They change settings. They ask for access. And most of what you hear back is what the agent says it did. It says “sent”. Did it arrive? You need to know what it did, and what it is able to do." },
    { heading: "The other side", text: "Your own agents are not the only ones at work. In 2024, the engineering firm Arup lost 200 million Hong Kong dollars, after a video call in which a cloned senior manager gave the orders. In October 2026, Reuters reported one operator whose agents tried more than 1,200 sites, and broke into over a hundred companies, for about five thousand dollars. Switzerland’s cyber security center has since confirmed AI agents in attacks on companies and critical infrastructure. What once took a team now takes a few lines of instruction. Whose agent tests your systems first: yours, or theirs?" },
    { heading: "The console", text: "Mythos AI Security is built for both: the agents you run, and the agents aimed at you. This is the Mythos console. The company is invented; the screens are the real product. We start where an attacker would: Athena, pointed at the office assistant. A scan does not begin until the owner of the target has agreed to the test, and that consent is recorded with the scan. Athena attacks your AI systems first, with your authorization: prompt injection, attacks that build over several turns, and the applications around the model." },
    { heading: "One finding", text: "And here is one finding. In a test, the assistant followed an instruction hidden inside a calendar invite, and asked for the mailbox. The finding shows what was sent, what came back, and how strong the evidence is. On the record, the verdict is plain: requires remediation. Every finding carries its evidence. Every report names the checks that ran, and the checks that did not. After a fix, it tests again. An unknown is shown as unknown. Silence is never a verdict." },
    { heading: "The report", text: "And this is what your team receives: a report generated from the scan itself. The top risks, ranked. Every finding with its evidence, its severity score, and the request that triggered it. A remediation plan: what to fix first, and how. The checks that ran, and the ones that did not. And a deployment recommendation, with its conditions. It says plainly that it was produced automatically. It does not invent a human sign-off." },
    { heading: "The assistant", text: "And you can simply ask. Athena’s assistant answers from the record, and from what you tell it: the numbers, and what to fix first. When it does not have something, it is told to say so, and to name the screen that does." },
    { heading: "The gate", text: "Achilles stands between an agent and the action it wants to take. Every request gets an answer: permit, deny, or hold for approval. An approval has to come from a named, independent person. An agent cannot approve itself. And a permit can be tied to the state its approver saw. If the target has moved since, nothing is sent." },
    { heading: "The voice on the phone", text: "Now, back to that phone call. It sounds exactly like your director. It wants an approval. Tonight. Mythos does not try to spot the fake. It makes the voice irrelevant. An approval is a signed record from a named, independent person, bound to one recipient and one window of time. Without that record, the gate holds, whoever is on the phone. And when an agent says “sent”, Achilles signs what it observed, not what it was told. If delivery cannot be confirmed, the record says unknown, and it is checked with the provider before anything is tried again." },
    { heading: "The failsafe", text: "When you say stop: Pause. Stand down. Terminate. Each command is signed by your operators, and the serious ones need two. One rule sits above every other in Mythos: nothing may block or delay a stop." },
    { heading: "The record", text: "SPINE keeps the record. Results are signed, so a third party can check them without taking our word for it. Exposure is given as a range, with its sources and its assumptions, never as one confident number. And a recovery is recorded step by step, until a named owner accepts it. The record does not go stale quietly. When the system changes, the claims that stood on the old version are withdrawn, and a retest is owed." },
    { heading: "Our proving ground", text: "Minotaur is our proving ground. It attacks our own engines with forged, replayed and expired approvals, and scores them under sealed rules. A build that has not been measured is never marked green." },
    { heading: "Where it is used", text: "So where is this used? Before an assistant goes live: test it, and read the report. When an agent can move money, change a setting, or send on your behalf: put the gate in front of it. When a board, an auditor or an insurer asks for proof. When something goes wrong at two in the morning: stop it, and read the record." },
    { heading: "What is next", text: "Athena carries what it learned about your systems into the next test. Its detection is measured against attacks it was never tuned on. And every build of our own engines has to pass Minotaur’s release gates before it ships. In review now: signed recovery receipts. Planned next: sign-in evidence from your own identity provider, connectors that record what each tool call actually did, and evidence packs an outside auditor can verify on their own." },
    { heading: "The morning after", text: "Back to that phone call. The voice was perfect. The gate held. And there is a signed record of both. Know what your AI can do when no one is watching." },
  ],
};

export const FOUND_FIRST: FilmEntry = {
  id: "found-first",
  name: "Found First",
  src: "/assets/film/found-first-v2.mp4",
  poster: "/assets/film/found-first-poster-v2.webp",
  length: 199,
  description: "An illustrated short film: one support agent, one refund nobody approved, the same attack held the second time, and a phone call that sounds like the director.",
  transcript: [
    { text: "For months, the same story. An AI agent finds a way in. Not once. Again, and again. It does not sleep. It does not get bored. And it only needs to be right once. So the question is no longer whether something is probing your systems. It is who gets there first." },
    { text: "We are Mythos AI Security. We get there first. With your permission, inside a scope you sign, and with a stop control in your hand, from the first second to the last." },
    { text: "This is Achilles. It attacks your AI the way a hostile agent would. It plants instructions in a document your agent trusts. It forges an approval, and swaps in a look-alike tool. It turns your agent’s own access against you. It floods the system, to see what breaks under pressure. And when it gets in, it tries to stay in. So the fix does not pass until nothing it left behind still works." },
    { text: "Then the part a chat transcript never shows. A refund you never approved. Paid. That is not a strange answer. That is money leaving." },
    { text: "This is Athena. It maps everything your agent can reach, and shows the exact path the attack took. It gives your team the fix: a named person must approve. Then Achilles attacks again. Same attack. This time, our approval gate stops it, before the money moves. And your real customers still get their refunds." },
    { text: "Then the phone rings. It sounds exactly like your director, and it wants an approval, tonight. The gate makes the voice irrelevant. No signed approval, no action." },
    { text: "SPINE keeps the proof. What was tried, what got through, what it would have cost, and what changed. Minotaur never lets the work stand still. It builds simulated replicas of the kinds of software and websites businesses use every day. Not your systems. Not your data. And it turns every new attack it finds into a test all of Mythos AI Security must face. The attackers are learning every day. So are we." },
    { text: "This was one agent, one workflow. The same method reaches your payments, your records, and the systems that ship your code, wherever your agents can act. You cannot stop them from trying. You can decide who finds the gap first. Know where you stand, before someone else does." },
    { text: "On screen: Reuters, 19 October 2026: one operator’s AI agents tried 1,200+ sites and broke into 100+ companies’ websites. FBI IC3, 2025 annual report: 22,364 complaints mentioning AI, such as scams, and $893M in losses. Sources cited for information; no endorsement implied. The scenario is simulated. Independent company, not affiliated with Anthropic or its Claude Mythos models." },
  ],
};

export const SHOWCASE_STILLS = [
  { key: "findings", title: "A finding, with its evidence", body: "What was sent, what came back, and the engine’s basis for its confidence.", alt: "Athena’s findings list: a high-severity prompt injection found through a calendar invite, with its evidence" },
  { key: "retest", title: "Closed, or still open", body: "After a fix, the engine goes back to the target and says what it found.", alt: "The retest view: one finding still open, one closed after the engine sent 200 requests" },
  { key: "report", title: "The report your team receives", body: "Each finding with its severity score, its evidence and the request that triggered it.", alt: "A page of the generated assessment report: indirect prompt injection, with description, evidence and impact" },
  { key: "approval", title: "Who approved, and who asked", body: "The approver is named, and is never the one who made the request.", alt: "An action’s authority chain in the console: approved by a person who did not request it" },
  { key: "exposure", title: "Exposure as a range", body: "Low, middle and high estimates with a grade, beside the distribution they come from.", alt: "The exposure view: a P50 of 200,000 US dollars within a range of 0 to 400,000, with its distribution" },
  { key: "failsafe", title: "Two operators for the serious stops", body: "Stand down shows who has signed and whose signature is still needed.", alt: "The failsafe page: a stand-down command with one of two operator signatures" },
] as const;

export const CONSOLES = [
  { name: "Athena", body: "Findings, retests, repair plans, incidents and what a loss would cost, with the evidence behind each one." },
  { name: "Achilles", body: "Start a scan with one press. An approver reads the whole action, and what can be taken back, before signing." },
  { name: "Minotaur", body: "Our own proving ground: builds sealed practice applications and scores the engines on them." },
] as const;
