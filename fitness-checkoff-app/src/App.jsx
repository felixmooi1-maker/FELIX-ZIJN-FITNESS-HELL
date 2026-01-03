import React, { useEffect, useMemo, useState } from "react";

// Minimalistische check-off app met cartoon-achtige SVG-plaatjes.
// Alles lokaal. Opslag via localStorage.

const STORAGE_KEY = "fit_checkoff_v2"; // v2 i.v.m. trainingshistorie

function uid(programId, exerciseId) {
  return `${programId}::${exerciseId}`;
}

function nowIso() {
  return new Date().toISOString();
}

// -------------------------
// Cartoon icon set (SVG)
// -------------------------
function Icon({ type }) {
  const common = {
    width: 36,
    height: 36,
    viewBox: "0 0 64 64",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };

  if (type === "dumbbell") {
    return (
      <svg {...common} aria-hidden="true">
        <rect x="10" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
        <rect x="44" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
        <rect x="20" y="28" width="24" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
        <circle cx="16" cy="32" r="2" fill="currentColor" />
        <circle cx="48" cy="32" r="2" fill="currentColor" />
      </svg>
    );
  }

  // machine
  return (
    <svg {...common} aria-hidden="true">
      <rect x="10" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="42" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
      <path d="M22 18H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 46H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 22V42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M38 22V42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <rect x="26" y="28" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}

function MachinePic({ kind }) {
  // Simpele cartoon-plaatjes per machine/oefening. Zwart op wit, dikke lijnen.
  const common = {
    width: 56,
    height: 56,
    viewBox: "0 0 64 64",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };
  const S = ({ children }) => (
    <svg {...common} aria-hidden="true" className="text-neutral-900">
      {children}
    </svg>
  );

  switch (kind) {
    case "legPress":
      return (
        <S>
          <rect x="10" y="42" width="44" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M18 42L34 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="30" y="18" width="20" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="14" y="28" width="12" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "chestPress":
      return (
        <S>
          <rect x="10" y="12" width="12" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="42" y="12" width="12" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="24" y="30" width="16" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M22 24H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M22 46H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
    case "latPulldown":
      return (
        <S>
          <rect x="12" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M24 14H52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 14V28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M42 28H58" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="34" y="38" width="18" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "seatedRow":
      return (
        <S>
          <rect x="10" y="44" width="44" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="14" y="28" width="18" height="12" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M32 30H54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="54" cy="30" r="3" fill="currentColor" />
          <path d="M36 38H54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
    case "shoulderPress":
      return (
        <S>
          <rect x="14" y="34" width="20" height="14" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M24 34V18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 18H34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="38" y="14" width="12" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "legCurl":
      return (
        <S>
          <rect x="10" y="42" width="44" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="14" y="26" width="20" height="12" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M34 32H52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="46" y="26" width="8" height="12" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "calfRaise":
      return (
        <S>
          <rect x="12" y="44" width="40" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M22 44V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M42 44V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 22H44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
    case "cableCore":
      return (
        <S>
          <rect x="14" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M26 16H52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="52" cy="16" r="3" fill="currentColor" />
          <path d="M48 20L40 34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="32" y="36" width="14" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "db":
      return (
        <S>
          <rect x="10" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
          <rect x="44" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
          <rect x="20" y="28" width="24" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    default:
      return (
        <S>
          <rect x="12" y="12" width="40" height="40" rx="10" stroke="currentColor" strokeWidth="4" />
          <path d="M22 32H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
  }
}

function picForExercise(programId, exerciseId) {
  // Grofweg genoeg voor herkenning. Alles cartoon-achtig.
  const map = {
    "leg-press": "legPress",
    "hack-squat": "legPress",
    "chest-press": "chestPress",
    "pec-deck": "chestPress",
    "lat-pulldown": "latPulldown",
    "assisted-pullup": "latPulldown",
    "seated-row": "seatedRow",
    "cable-row-1arm": "seatedRow",
    "shoulder-press": "shoulderPress",
    "leg-curl": "legCurl",
    "leg-extension": "legCurl",
    "calf-raise": "calfRaise",
    "cable-crunch": "cableCore",
    "cable-woodchop": "cableCore",

    // dumbbells
    "db-goblet-squat": "db",
    "db-romanian-deadlift": "db",
    "db-bench-press": "db",
    "db-row": "db",
    "db-shoulder-press": "db",
    "db-lunge": "db",
    "db-curl": "db",
    "db-triceps": "db",
    "db-farmer-carry": "db",
  };

  return map[exerciseId] || (programId === "dumbbells-only" ? "db" : "machine");
}

function Chip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700">
      {children}
    </span>
  );
}

function SectionTitle({ children }) {
  return <div className="text-sm font-semibold text-neutral-900">{children}</div>;
}

const PROGRAMS = [
  {
    id: "machines-1",
    name: "Schema 1 (laag)",
    intensity: "Laag",
    equipment: "machines",
    goal: "Techniek, rustig volume.",
    exercises: [
      { id: "leg-press", name: "Leg press", muscles: ["Quadriceps", "Hamstrings", "Glutes"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "chest-press", name: "Chest press machine", muscles: ["Borst", "Triceps", "Schouders"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "lat-pulldown", name: "Lat pulldown", muscles: ["Rug (lats)", "Biceps", "Achterste schouder"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "seated-row", name: "Seated row", muscles: ["Rug (midden)", "Biceps", "Rhomboids"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "shoulder-press", name: "Shoulder press machine", muscles: ["Schouders", "Triceps"], sets: 2, reps: "10–12", rest: "60–90 sec" },
      { id: "leg-curl", name: "Seated leg curl", muscles: ["Hamstrings"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "calf-raise", name: "Calf raise machine", muscles: ["Kuiten"], sets: 2, reps: "12–15", rest: "45–60 sec" },
      { id: "cable-crunch", name: "Cable crunch", muscles: ["Buik (rectus)", "Core"], sets: 2, reps: "12–15", rest: "45–60 sec" },
    ],
  },
  {
    id: "machines-2",
    name: "Schema 2 (middel)",
    intensity: "Middel",
    equipment: "machines",
    goal: "Meer volume en iets zwaarder.",
    exercises: [
      { id: "hack-squat", name: "Hack squat / squat machine", muscles: ["Quadriceps", "Glutes", "Core"], sets: 4, reps: "8–10", rest: "90 sec" },
      { id: "chest-press", name: "Chest press machine", muscles: ["Borst", "Triceps", "Schouders"], sets: 4, reps: "8–10", rest: "90 sec" },
      { id: "lat-pulldown", name: "Lat pulldown", muscles: ["Rug (lats)", "Biceps", "Achterste schouder"], sets: 4, reps: "8–10", rest: "90 sec" },
      { id: "leg-extension", name: "Leg extension", muscles: ["Quadriceps"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "seated-row", name: "Seated row", muscles: ["Rug (midden)", "Biceps", "Rhomboids"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "pec-deck", name: "Pec deck / fly machine", muscles: ["Borst", "Voorste schouder"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "hip-abduction", name: "Hip abduction machine", muscles: ["Glutes (medius)", "Heup"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "back-extension", name: "Back extension machine", muscles: ["Onderrug", "Glutes", "Hamstrings"], sets: 2, reps: "10–12", rest: "60–90 sec" },
      { id: "plank", name: "Plank (mat)", muscles: ["Core", "Schouders"], sets: 2, reps: "30–45 sec", rest: "45–60 sec" },
    ],
  },
  {
    id: "machines-3",
    name: "Schema 3 (hoog)",
    intensity: "Hoog",
    equipment: "machines",
    goal: "Zwaarder, strakkere rust, hogere prikkel.",
    exercises: [
      { id: "leg-press", name: "Leg press (zwaar)", muscles: ["Quadriceps", "Hamstrings", "Glutes"], sets: 5, reps: "6–8", rest: "120 sec" },
      { id: "chest-press", name: "Chest press (zwaar)", muscles: ["Borst", "Triceps", "Schouders"], sets: 5, reps: "6–8", rest: "120 sec" },
      { id: "assisted-pullup", name: "Assisted pull-up machine", muscles: ["Rug (lats)", "Biceps", "Core"], sets: 4, reps: "6–8", rest: "120 sec" },
      { id: "seated-row", name: "Seated row (zwaar)", muscles: ["Rug (midden)", "Biceps", "Rhomboids"], sets: 4, reps: "8–10", rest: "90–120 sec" },
      { id: "shoulder-press", name: "Shoulder press machine", muscles: ["Schouders", "Triceps"], sets: 3, reps: "8–10", rest: "90 sec" },
      { id: "leg-curl", name: "Seated leg curl", muscles: ["Hamstrings"], sets: 3, reps: "10–12", rest: "75–90 sec" },
      { id: "cable-row-1arm", name: "1-arm cable row", muscles: ["Rug", "Biceps", "Core"], sets: 3, reps: "10 per kant", rest: "60–90 sec" },
      { id: "cable-woodchop", name: "Cable woodchop", muscles: ["Core", "Obliques"], sets: 3, reps: "10–12 per kant", rest: "60 sec" },
    ],
  },
  {
    id: "dumbbells-only",
    name: "Extra schema (dumbbells)",
    intensity: "Variabel",
    equipment: "dumbbell",
    goal: "Volledig lichaam, alleen dumbbells.",
    exercises: [
      { id: "db-goblet-squat", name: "Goblet squat", muscles: ["Quadriceps", "Glutes", "Core"], sets: 4, reps: "10–12", rest: "90 sec" },
      { id: "db-romanian-deadlift", name: "Romanian deadlift", muscles: ["Hamstrings", "Glutes", "Onderrug"], sets: 4, reps: "8–10", rest: "90–120 sec" },
      { id: "db-bench-press", name: "Dumbbell bench press", muscles: ["Borst", "Triceps", "Schouders"], sets: 4, reps: "8–12", rest: "90 sec" },
      { id: "db-row", name: "1-arm dumbbell row", muscles: ["Rug (lats)", "Biceps", "Core"], sets: 3, reps: "10–12 per kant", rest: "75–90 sec" },
      { id: "db-shoulder-press", name: "Dumbbell shoulder press", muscles: ["Schouders", "Triceps"], sets: 3, reps: "8–12", rest: "75–90 sec" },
      { id: "db-lunge", name: "Walking lunge", muscles: ["Quadriceps", "Glutes", "Hamstrings"], sets: 3, reps: "10 per been", rest: "75–90 sec" },
      { id: "db-curl", name: "Biceps curl", muscles: ["Biceps"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "db-triceps", name: "Overhead triceps extension", muscles: ["Triceps"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "db-farmer-carry", name: "Farmer carry", muscles: ["Grip", "Core", "Traps"], sets: 2, reps: "30–45 sec", rest: "60–90 sec" },
    ],
  },
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { checks: {}, notes: {}, sessions: [] };
    const parsed = JSON.parse(raw);
    return {
      checks: parsed.checks || {},
      notes: parsed.notes || {},
      sessions: parsed.sessions || [],
    };
  } catch {
    return { checks: {}, notes: {}, sessions: [] };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function percentDone(program, checks) {
  const total = program.exercises.length;
  const done = program.exercises.filter((ex) => checks[uid(program.id, ex.id)]).length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

function safeDateLabel(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export default function App() {
  const [activeProgramId, setActiveProgramId] = useState(PROGRAMS[0].id);
  const [checks, setChecks] = useState({});
  const [notes, setNotes] = useState({});
  const [sessions, setSessions] = useState([]); // trainingshistorie
  const [activeTab, setActiveTab] = useState("train"); // train | history
  const [activeSession, setActiveSession] = useState(null); // {id, programId, startedAt}
  const [historyOpenId, setHistoryOpenId] = useState(null);

  useEffect(() => {
    const s = loadState();
    setChecks(s.checks);
    setNotes(s.notes);
    setSessions(s.sessions);
  }, []);

  useEffect(() => {
    saveState({ checks, notes, sessions });
  }, [checks, notes, sessions]);

  const activeProgram = useMemo(
    () => PROGRAMS.find((p) => p.id === activeProgramId) || PROGRAMS[0],
    [activeProgramId]
  );

  const progress = useMemo(() => percentDone(activeProgram, checks), [activeProgram, checks]);

  function toggle(programId, exerciseId) {
    const k = uid(programId, exerciseId);
    setChecks((prev) => ({ ...prev, [k]: !prev[k] }));
  }

  function resetProgram(programId) {
    const program = PROGRAMS.find((p) => p.id === programId);
    if (!program) return;

    setChecks((prev) => {
      const next = { ...prev };
      for (const ex of program.exercises) delete next[uid(programId, ex.id)];
      return next;
    });

    setNotes((prev) => {
      const next = { ...prev };
      for (const ex of program.exercises) delete next[uid(programId, ex.id)];
      return next;
    });
  }

  function startSession() {
    // startmoment vastleggen (optioneel). Vinkjes blijven per schema werken zoals eerst.
    const id = `s_${Math.random().toString(16).slice(2)}_${Date.now()}`;
    setActiveSession({ id, programId: activeProgramId, startedAt: nowIso() });
  }

  function finishSession() {
    if (!activeSession) return;

    const program = PROGRAMS.find((p) => p.id === activeSession.programId);
    if (!program) return;

    const completedAt = nowIso();
    const exerciseRows = program.exercises.map((ex) => {
      const key = uid(program.id, ex.id);
      return {
        id: ex.id,
        name: ex.name,
        muscles: ex.muscles,
        sets: ex.sets,
        reps: ex.reps,
        rest: ex.rest,
        done: !!checks[key],
        note: notes[key] || "",
      };
    });

    const allDone = exerciseRows.every((r) => r.done);
    if (!allDone) return;

    const record = {
      id: activeSession.id,
      programId: program.id,
      programName: program.name,
      startedAt: activeSession.startedAt,
      completedAt,
      exercises: exerciseRows,
    };

    setSessions((prev) => [record, ...prev].slice(0, 200)); // simpele limiet
    setActiveSession(null);
  }

  function deleteSession(id) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (historyOpenId === id) setHistoryOpenId(null);
  }

  const canFinish = activeSession && activeSession.programId === activeProgramId && progress.done === progress.total;

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <div className="mx-auto max-w-3xl px-4 py-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xl font-semibold">Training check-off</div>
            <div className="mt-1 text-sm text-neutral-600">
              Vink per oefening af. Sla afgeronde trainingen op in je historie.
            </div>
          </div>
          <div className="flex items-center gap-2 text-neutral-900">
            <div className="rounded-2xl border border-neutral-200 p-2 shadow-sm">
              <Icon type={activeProgram.equipment === "dumbbell" ? "dumbbell" : "machine"} />
            </div>
          </div>
        </header>

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setActiveTab("train")}
            className={
              "rounded-xl border px-3 py-2 text-sm shadow-sm " +
              (activeTab === "train" ? "border-neutral-900" : "border-neutral-200 hover:border-neutral-400")
            }
          >
            Train
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={
              "rounded-xl border px-3 py-2 text-sm shadow-sm " +
              (activeTab === "history" ? "border-neutral-900" : "border-neutral-200 hover:border-neutral-400")
            }
          >
            Historie
          </button>

          <div className="ml-auto flex gap-2">
            {!activeSession ? (
              <button
                onClick={startSession}
                className="rounded-xl border border-neutral-200 px-3 py-2 text-sm hover:border-neutral-400"
              >
                Start training
              </button>
            ) : (
              <button
                onClick={() => setActiveSession(null)}
                className="rounded-xl border border-neutral-200 px-3 py-2 text-sm hover:border-neutral-400"
              >
                Stop
              </button>
            )}

            <button
              onClick={finishSession}
              disabled={!canFinish}
              className={
                "rounded-xl border px-3 py-2 text-sm " +
                (canFinish
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-neutral-400")
              }
              title={canFinish ? "Sla deze training op" : "Vink eerst alles af"}
            >
              Opslaan
            </button>
          </div>
        </div>

        {activeTab === "train" ? (
          <>
            <div className="mt-6 grid gap-3">
              <SectionTitle>Schema</SectionTitle>
              <div className="flex flex-wrap gap-2">
                {PROGRAMS.map((p) => {
                  const pProg = percentDone(p, checks);
                  const active = p.id === activeProgramId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setActiveProgramId(p.id)}
                      className={
                        "rounded-2xl border px-3 py-2 text-left shadow-sm transition " +
                        (active ? "border-neutral-900" : "border-neutral-200 hover:border-neutral-400")
                      }
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold">{p.name}</div>
                          <div className="mt-0.5 flex flex-wrap gap-1">
                            <Chip>{p.intensity}</Chip>
                            <Chip>{p.equipment === "dumbbell" ? "Dumbbells" : "Machines"}</Chip>
                          </div>
                        </div>
                        <div className="text-xs text-neutral-600">{pProg.pct}%</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 rounded-2xl border border-neutral-200 p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{activeProgram.name}</div>
                    <div className="mt-1 text-sm text-neutral-600">{activeProgram.goal}</div>
                    {activeSession && activeSession.programId === activeProgramId ? (
                      <div className="mt-2 text-xs text-neutral-600">
                        Training gestart: {safeDateLabel(activeSession.startedAt)}
                      </div>
                    ) : null}
                  </div>
                  <button
                    onClick={() => resetProgram(activeProgram.id)}
                    className="rounded-xl border border-neutral-200 px-3 py-2 text-sm hover:border-neutral-400"
                  >
                    Reset
                  </button>
                </div>

                <div className="mt-3">
                  <div className="h-2 w-full rounded-full bg-neutral-100">
                    <div className="h-2 rounded-full bg-neutral-900" style={{ width: `${progress.pct}%` }} />
                  </div>
                  <div className="mt-2 text-xs text-neutral-600">
                    {progress.done} van {progress.total} oefeningen afgerond
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <SectionTitle>Oefeningen</SectionTitle>

              <div className="grid gap-2">
                {activeProgram.exercises.map((ex) => {
                  const checked = !!checks[uid(activeProgram.id, ex.id)];
                  const k = uid(activeProgram.id, ex.id);
                  const picKind = picForExercise(activeProgram.id, ex.id);

                  return (
                    <div
                      key={ex.id}
                      className={
                        "rounded-2xl border p-4 shadow-sm " +
                        (checked ? "border-neutral-900" : "border-neutral-200")
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="text-sm font-semibold">{ex.name}</div>
                            <Chip>
                              {ex.sets} sets · {ex.reps}
                            </Chip>
                            <Chip>Rust: {ex.rest}</Chip>
                          </div>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {ex.muscles.map((m) => (
                              <Chip key={m}>{m}</Chip>
                            ))}
                          </div>

                          <div className="mt-3">
                            <input
                              value={notes[k] || ""}
                              onChange={(e) => setNotes((p) => ({ ...p, [k]: e.target.value }))}
                              placeholder="Notitie (gewicht, gevoel, etc.)"
                              className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-400"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="rounded-2xl border border-neutral-200 p-2">
                            <MachinePic kind={picKind} />
                          </div>

                          <button
                            onClick={() => toggle(activeProgram.id, ex.id)}
                            className={
                              "shrink-0 rounded-xl border px-3 py-2 text-sm transition " +
                              (checked
                                ? "border-neutral-900 bg-neutral-900 text-white"
                                : "border-neutral-200 hover:border-neutral-400")
                            }
                          >
                            {checked ? "Afgevinkt" : "Vink af"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-neutral-200 p-4 text-sm text-neutral-700 shadow-sm">
                <div className="font-semibold text-neutral-900">Opslaan</div>
                <div className="mt-1 grid gap-1">
                  <div>1) Tik op Start training (optioneel)</div>
                  <div>2) Vink alles af</div>
                  <div>3) Tik op Opslaan (verschijnt in Historie)</div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mt-6 grid gap-3">
              <SectionTitle>Historie</SectionTitle>

              {sessions.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200 p-4 text-sm text-neutral-600 shadow-sm">
                  Nog geen opgeslagen trainingen.
                </div>
              ) : (
                <div className="grid gap-2">
                  {sessions.map((s) => {
                    const open = historyOpenId === s.id;
                    return (
                      <div key={s.id} className="rounded-2xl border border-neutral-200 p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold">{s.programName}</div>
                            <div className="mt-1 text-xs text-neutral-600">
                              Start: {safeDateLabel(s.startedAt)} · Klaar: {safeDateLabel(s.completedAt)}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setHistoryOpenId(open ? null : s.id)}
                              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm hover:border-neutral-400"
                            >
                              {open ? "Sluit" : "Bekijk"}
                            </button>
                            <button
                              onClick={() => deleteSession(s.id)}
                              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm hover:border-neutral-400"
                            >
                              Verwijder
                            </button>
                          </div>
                        </div>

                        {open ? (
                          <div className="mt-4 grid gap-2">
                            {s.exercises.map((ex) => (
                              <div key={ex.id} className="rounded-xl border border-neutral-200 p-3">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold">{ex.name}</div>
                                    <div className="mt-1 flex flex-wrap gap-1">
                                      <Chip>
                                        {ex.sets} sets · {ex.reps}
                                      </Chip>
                                      <Chip>Rust: {ex.rest}</Chip>
                                      {ex.muscles.map((m) => (
                                        <Chip key={m}>{m}</Chip>
                                      ))}
                                    </div>
                                    {ex.note ? (
                                      <div className="mt-2 text-sm text-neutral-700">
                                        Notitie: {ex.note}
                                      </div>
                                    ) : null}
                                  </div>
                                  <div className={"text-sm " + (ex.done ? "text-neutral-900" : "text-neutral-400")}>
                                    {ex.done ? "Af" : "Niet af"}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
