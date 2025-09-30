import React from "react";
import { Shield, Star, Trophy, Award, Upload } from "lucide-react";

/**
 * KT Recruiting – Player Profile (Base Template)
 *
 * Notes
 * - Fixed prior syntax error by ensuring this file contains only valid TSX (no stray emoji text).
 * - Photo upload preview block returns a single JSX fragment.
 * - Minimal, valid lucide-react imports.
 * - Unspecified commit status is hidden (no chip).
 *
 * Features
 * - Editable player info (name, year, school, city/state, committed toggle, school of choice, logo, status)
 * - Photo upload with preview + remove
 * - Ratings block with 1–5⭐ sliders (KT / Kohl's / Chris Sailer)
 * - Per-source National & State rankings (w/ state code) for Kohl's & Chris Sailer
 * - 2025 Season stats (FG, XP, KO/TB) + admin editor
 * - Optional Recruitment Timeline + admin editor
 * - Demo test cases A–D at bottom
 */

// -----------------------------
// Types
// -----------------------------
export type KTRatingSource = "KT" | "Kohls" | "ChrisSailer";

export type StarRating = {
  source: KTRatingSource;
  stars: number; // 1.0 - 5.0 (0.1 steps)
  score100?: number; // 0-100, optional
  blurb?: string; // short descriptor
  link?: string; // external profile
  // External rankings (primarily for Kohl's & Chris Sailer)
  natRank?: number;
  stateRank?: number;
  stateCode?: string; // e.g., "CA"
};

export type CertificationTier = "none" | "kt_certified" | "kt_gold"; // kt_gold = NFL potential (rare)

export interface Certification {
  tier: CertificationTier;
  evaluator: string; // e.g., "KT Staff"
  date: string; // ISO date
  notes?: string;
}

export interface PlayerHeaderProps {
  name: string;
  classYear: string;
  school: string;
  cityState: string;
  committed?: { team: string; logoUrl?: string; status?: "scholarship" | "walk_on" } | null;
  photoFile?: File | null;
  photoPreview?: string;
  certification: Certification;
}

export interface RatingsBlockProps {
  ratings: StarRating[]; // [KT, Kohls, ChrisSailer]
}

// -----------------------------
// Utilities
// -----------------------------
const clamp = (n: number, min = 1, max = 5) => Math.max(min, Math.min(max, n));

function Stars({ value, size = 18 }: { value: number; size?: number }) {
  const v = clamp(value);
  const full = Math.floor(v);
  const half = v - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    <div className="flex items-center gap-0.5" aria-label={`${v} out of 5 stars`}>
      {Array.from({ length: full }).map((_, i) => (
        <Star key={`f-${i}`} size={size} className="fill-current text-yellow-500" />
      ))}
      {half === 1 && (
        <div className="relative" style={{ width: size, height: size }}>
          <Star size={size} className="text-yellow-500/50" />
          <Star
            size={size}
            className="absolute inset-0 text-yellow-500 overflow-hidden"
            style={{ clipPath: "inset(0 50% 0 0)" }}
          />
        </div>
      )}
      {Array.from({ length: empty }).map((_, i) => (
        <Star key={`e-${i}`} size={size} className="text-gray-300" />
      ))}
    </div>
  );
}

// -----------------------------
// Certification Badge
// -----------------------------
function CertificationBadge({ cert }: { cert: Certification }) {
  if (cert.tier === "none") return null;

  const common =
    "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md hover:shadow-lg transition";

  if (cert.tier === "kt_certified") {
    return (
      <span
        className={`${common} bg-yellow-400 text-black ring-1 ring-black/10`}
        title={`KT Certified — College Ready (evaluated ${cert.date})`}
      >
        {/* using a simple checkmark for broad compatibility */}
        ✓ KT CERTIFIED™
      </span>
    );
  }

  // kt_gold: NFL potential (rare)
  return (
    <span
      className={`${common} bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-black ring-2 ring-yellow-500`}
      title={`KT Gold — NFL Potential (evaluated ${cert.date})`}
    >
      <Trophy size={16} /> KT GOLD™ — NFL POTENTIAL
    </span>
  );
}

// -----------------------------
// Header / Hero Block
// -----------------------------
export function PlayerHeroHeader({
  name,
  classYear,
  school,
  cityState,
  committed,
  photoPreview,
  certification,
}: PlayerHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden rounded-2xl bg-neutral-900 text-white p-6 sm:p-8 lg:p-10 shadow-xl">
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Photo */}
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden ring-2 ring-white/10 bg-neutral-800">
          {photoPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoPreview} alt={`${name} headshot`} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full grid place-items-center text-neutral-400">
              <Shield />
            </div>
          )}
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{name}</h1>
            <CertificationBadge cert={certification} />
          </div>
          <p className="text-sm sm:text-base text-neutral-300 mt-1">
            Class of {classYear} • {school} — {cityState}
          </p>

          {/* Commitment */}
          {committed ? (
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm">
              <span className="font-semibold">Committed:</span>
              {committed.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={committed.logoUrl} alt={committed.team} className="h-5" />
              )}
              <span>{committed.team}</span>
              {/* Scholarship / Preferred Walk-On status chip (hidden if unspecified) */}
              {committed.status && (
                <span
                  className={`ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                    committed.status === "scholarship"
                      ? "bg-green-500/20 text-green-200 ring-1 ring-green-300/30"
                      : "bg-blue-500/20 text-blue-200 ring-1 ring-blue-300/30"
                  }`}
                  title={committed.status === "scholarship" ? "Scholarship" : "Preferred Walk-On"}
                >
                  {committed.status === "scholarship" ? "Scholarship" : "Preferred Walk-On"}
                </span>
              )}
            </div>
          ) : (
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm">
              <Award size={16} /> <span className="font-semibold">Uncommitted</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// -----------------------------
// Ratings Comparison Block
// -----------------------------
export function RatingsComparison({ ratings }: RatingsBlockProps) {
  const label = (s: KTRatingSource) =>
    s === "KT" ? "KT Recruiting" : s === "Kohls" ? "Kohl’s Kicking" : "Chris Sailer";

  return (
    <section className="mt-6 rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">Specialist Recruiting Ratings</h2>
        <span className="text-xs text-neutral-500">1–5 ⭐ sliders (admin)</span>
      </div>
      <ul className="grid sm:grid-cols-3 gap-4">
        {ratings.map((r) => (
          <li key={r.source} className="rounded-xl border border-neutral-200 p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{label(r.source)}</p>
              {r.link && (
                <a
                  href={r.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                  title="External profile"
                >
                  Profile
                </a>
              )}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <Stars value={r.stars} />
              <span className="text-sm font-semibold">{r.stars.toFixed(1)}</span>
              {typeof r.score100 === "number" && (
                <span className="text-xs text-neutral-500">({r.score100.toFixed(1)}/100)</span>
              )}
            </div>

            {(r.natRank || r.stateRank) && (
              <div className="mt-2 text-xs text-neutral-700 flex flex-wrap gap-3">
                {typeof r.natRank === "number" && <span>Natl: <b>#{r.natRank}</b></span>}
                {typeof r.stateRank === "number" && (
                  <span>
                    State{r.stateCode ? ` (${r.stateCode})` : ""}: <b>#{r.stateRank}</b>
                  </span>
                )}
              </div>
            )}

            {r.blurb && <p className="mt-2 text-sm text-neutral-600">{r.blurb}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

// -----------------------------
// Admin – Player Info Form (Upload + Remove Photo + Committed toggle)
// -----------------------------
export function AdminPlayerInfoForm({
  value,
  onChange,
}: {
  value: PlayerHeaderProps;
  onChange: (next: PlayerHeaderProps) => void;
}) {
  const set = (key: keyof PlayerHeaderProps, v: any) => onChange({ ...value, [key]: v });

  // Committed toggle for admin: explicit control over committed/uncommitted
  const committedEnabled = !!value.committed;
  const setCommittedEnabled = (enabled: boolean) => {
    if (!enabled) {
      set("committed", null);
    } else {
      set("committed", {
        team: value.committed?.team ?? "",
        logoUrl: value.committed?.logoUrl ?? "",
        status: value.committed?.status,
      });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        set("photoFile", file);
        set("photoPreview", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4">
      <h3 className="font-semibold">Admin: Player Info</h3>
      <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
        <label className="grid gap-1">
          <span>Name</span>
          <input className="rounded border px-2 py-1" value={value.name} onChange={(e) => set("name", e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span>Class Year</span>
          <input className="rounded border px-2 py-1" value={value.classYear} onChange={(e) => set("classYear", e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span>School</span>
          <input className="rounded border px-2 py-1" value={value.school} onChange={(e) => set("school", e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span>City, State</span>
          <input className="rounded border px-2 py-1" value={value.cityState} onChange={(e) => set("cityState", e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span>Upload Photo</span>
          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" id="photo-upload" />
          <label htmlFor="photo-upload" className="cursor-pointer flex items-center gap-2 rounded border px-2 py-2 hover:bg-neutral-100">
            <Upload size={16} /> <span>Click to Upload Photo</span>
          </label>
          {value.photoPreview && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value.photoPreview} alt="Preview" className="mt-2 w-24 h-24 object-cover rounded-lg" />
              <button
                type="button"
                onClick={() => {
                  set("photoFile", null);
                  set("photoPreview", "");
                }}
                className="mt-2 text-xs text-red-600 hover:underline"
              >
                Remove Photo
              </button>
            </>
          )}
        </label>

        {/* Commitment Controls */}
        <div className="sm:col-span-2 rounded border p-3">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={committedEnabled} onChange={(e) => setCommittedEnabled(e.target.checked)} />
            <span>Committed</span>
          </label>

          {committedEnabled && (
            <div className="mt-3 grid sm:grid-cols-3 gap-3">
              <label className="grid gap-1">
                <span>School of Choice (Team)</span>
                <input
                  className="rounded border px-2 py-1"
                  value={value.committed?.team ?? ""}
                  onChange={(e) =>
                    set("committed", {
                      team: e.target.value,
                      logoUrl: value.committed?.logoUrl ?? "",
                      status: value.committed?.status,
                    })
                  }
                />
              </label>
              <label className="grid gap-1">
                <span>Team Logo URL</span>
                <input
                  className="rounded border px-2 py-1"
                  value={value.committed?.logoUrl ?? ""}
                  onChange={(e) =>
                    set("committed", {
                      team: value.committed?.team ?? "",
                      logoUrl: e.target.value,
                      status: value.committed?.status,
                    })
                  }
                />
              </label>
              <label className="grid gap-1">
                <span>Commitment Status</span>
                <select
                  className="rounded border px-2 py-1"
                  value={value.committed?.status ?? ""}
                  onChange={(e) =>
                    set("committed", {
                      team: value.committed?.team ?? "",
                      logoUrl: value.committed?.logoUrl ?? "",
                      status: (e.target.value || undefined) as "scholarship" | "walk_on" | undefined,
                    })
                  }
                >
                  <option value="">— Select —</option>
                  <option value="scholarship">Scholarship</option>
                  <option value="walk_on">Preferred Walk-On</option>
                </select>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// -----------------------------
// Admin – Ratings Sliders (+ external rankings)
// -----------------------------
export function AdminRatingsSliders({
  ratings,
  onChange,
}: {
  ratings: StarRating[];
  onChange: (next: StarRating[]) => void;
}) {
  const update = (idx: number, key: keyof StarRating, value: any) => {
    const next = [...ratings];
    // @ts-ignore
    next[idx][key] = value;
    onChange(next);
  };

  return (
    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <h3 className="font-semibold">Admin: Ratings & External Rankings</h3>
      <div className="mt-3 grid gap-4">
        {ratings.map((r, i) => (
          <div key={r.source} className="rounded-lg bg-white p-3 border">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {r.source === "KT" ? "KT Recruiting" : r.source === "Kohls" ? "Kohl’s Kicking" : "Chris Sailer"}
              </span>
              <span className="text-xs text-neutral-500">{r.stars.toFixed(1)} ⭐</span>
            </div>

            {/* Star slider */}
            <input
              type="range"
              min={1}
              max={5}
              step={0.1}
              value={r.stars}
              onChange={(e) => update(i, "stars", parseFloat(e.target.value))}
              className="mt-2 w-full"
            />

            <div className="mt-2 grid lg:grid-cols-6 sm:grid-cols-3 grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-1">
                Score (0–100)
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={r.score100 ?? ""}
                  onChange={(e) => update(i, "score100", e.target.value === "" ? undefined : parseFloat(e.target.value))}
                  className="ml-2 w-20 rounded border px-1 py-0.5"
                />
              </label>
              <label className="flex items-center gap-1">
                Nat Rank
                <input
                  type="number"
                  min={1}
                  value={r.natRank ?? ""}
                  onChange={(e) => update(i, "natRank", e.target.value === "" ? undefined : parseInt(e.target.value))}
                  className="ml-2 w-20 rounded border px-1 py-0.5"
                />
              </label>
              <label className="flex items-center gap-1">
                State Rank
                <input
                  type="number"
                  min={1}
                  value={r.stateRank ?? ""}
                  onChange={(e) => update(i, "stateRank", e.target.value === "" ? undefined : parseInt(e.target.value))}
                  className="ml-2 w-20 rounded border px-1 py-0.5"
                />
              </label>
              <label className="flex items-center gap-1">
                State Code
                <input
                  placeholder="CA"
                  value={r.stateCode ?? ""}
                  onChange={(e) => update(i, "stateCode", e.target.value.toUpperCase())}
                  className="ml-2 w-16 rounded border px-1 py-0.5"
                />
              </label>
              <label className="lg:col-span-2 col-span-2 flex items-center gap-1">
                External Link
                <input
                  placeholder="https://..."
                  value={r.link ?? ""}
                  onChange={(e) => update(i, "link", e.target.value)}
                  className="ml-2 w-full rounded border px-2 py-0.5"
                />
              </label>
              <input
                placeholder="Short blurb (optional)"
                value={r.blurb ?? ""}
                onChange={(e) => update(i, "blurb", e.target.value)}
                className="lg:col-span-6 col-span-2 rounded border px-2 py-1"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// -----------------------------
// 2025 Season Stats
// -----------------------------
export interface Season2025Stats {
  fg: { fgm: number; fga: number; long: number };
  xp: { xpm: number; xpa: number };
  ko: { attempts: number; touchbacks: number };
}

function pct(made: number, att: number) {
  if (!att) return "—";
  return `${((made / att) * 100).toFixed(1)}%`;
}

export function Stats2025Card({ stats }: { stats: Season2025Stats }) {
  return (
    <section className="mt-6 rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold mb-3">2025 Season Stats</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {/* Field Goals */}
        <div className="rounded-xl border p-4">
          <h3 className="font-semibold mb-2">Field Goals</h3>
          <table className="w-full text-sm">
            <tbody className="[&_td]:py-1">
              <tr><td>FGM</td><td className="text-right font-medium">{stats.fg.fgm}</td></tr>
              <tr><td>FGA</td><td className="text-right font-medium">{stats.fg.fga}</td></tr>
              <tr><td>FG%</td><td className="text-right font-medium">{pct(stats.fg.fgm, stats.fg.fga)}</td></tr>
              <tr><td>Long</td><td className="text-right font-medium">{stats.fg.long}</td></tr>
            </tbody>
          </table>
        </div>

        {/* Extra Points */}
        <div className="rounded-xl border p-4">
          <h3 className="font-semibold mb-2">Extra Points</h3>
          <table className="w-full text-sm">
            <tbody className="[&_td]:py-1">
              <tr><td>XPM</td><td className="text-right font-medium">{stats.xp.xpm}</td></tr>
              <tr><td>XPA</td><td className="text-right font-medium">{stats.xp.xpa}</td></tr>
              <tr><td>XP%</td><td className="text-right font-medium">{pct(stats.xp.xpm, stats.xp.xpa)}</td></tr>
            </tbody>
          </table>
        </div>

        {/* Kickoffs / Touchbacks */}
        <div className="rounded-xl border p-4">
          <h3 className="font-semibold mb-2">Kickoffs / Touchbacks</h3>
          <table className="w-full text-sm">
            <tbody className="[&_td]:py-1">
              <tr><td>Kickoffs</td><td className="text-right font-medium">{stats.ko.attempts}</td></tr>
              <tr><td>Touchbacks</td><td className="text-right font-medium">{stats.ko.touchbacks}</td></tr>
              <tr><td>TB%</td><td className="text-right font-medium">{pct(stats.ko.touchbacks, stats.ko.attempts)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function AdminStats2025Form({
  value,
  onChange,
}: {
  value: Season2025Stats;
  onChange: (next: Season2025Stats) => void;
}) {
  const set = (path: string, v: number) => {
    const next = JSON.parse(JSON.stringify(value)) as Season2025Stats;
    const [a, b] = path.split(".");
    // @ts-ignore
    next[a][b] = v;
    onChange(next);
  };
  const Field = ({ label, path, min = 0 }: { label: string; path: string; min?: number }) => (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        value={(path.split(".").reduce((acc: any, k: string) => acc[k], value) as number) ?? 0}
        onChange={(e) => set(path, parseInt(e.target.value || "0"))}
        className="rounded border px-2 py-1"
      />
    </label>
  );
  return (
    <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4">
      <h3 className="font-semibold">Admin: 2025 Stats</h3>
      <div className="mt-3 grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg border p-3">
          <h4 className="font-medium mb-2">Field Goals</h4>
          <div className="grid gap-2">
            <Field label="FGM" path="fg.fgm" />
            <Field label="FGA" path="fg.fga" />
            <Field label="Long" path="fg.long" />
          </div>
        </div>
        <div className="rounded-lg border p-3">
          <h4 className="font-medium mb-2">Extra Points</h4>
          <div className="grid gap-2">
            <Field label="XPM" path="xp.xpm" />
            <Field label="XPA" path="xp.xpa" />
          </div>
        </div>
        <div className="rounded-lg border p-3">
          <h4 className="font-medium mb-2">Kickoffs</h4>
          <div className="grid gap-2">
            <Field label="Kickoffs" path="ko.attempts" />
            <Field label="Touchbacks" path="ko.touchbacks" />
          </div>
        </div>
      </div>
    </section>
  );
}

// -----------------------------
// Recruitment Timeline (optional)
// -----------------------------
export type RecruitmentEventType = "offer" | "visit" | "commit" | "camp" | "other";
export interface RecruitmentEvent {
  date: string; // ISO
  title: string; // e.g., "Offer: UCLA"
  type?: RecruitmentEventType;
  details?: string;
}

export function RecruitmentTimeline({ events }: { events: RecruitmentEvent[] }) {
  if (!events || events.length === 0) return null;
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const colorFor = (t?: RecruitmentEventType) =>
    t === "offer" ? "bg-blue-500" : t === "visit" ? "bg-purple-500" : t === "commit" ? "bg-green-500" : t === "camp" ? "bg-amber-500" : "bg-neutral-400";
  return (
    <section className="mt-6 rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold mb-4">Recruitment Timeline</h2>
      <ol className="relative border-s">
        {sorted.map((e, i) => (
          <li key={i} className="ms-6 mb-4">
            <span className={`absolute -start-1.5 mt-1 h-3 w-3 rounded-full ${colorFor(e.type)} ring-2 ring-white`}></span>
            <div className="flex items-center justify-between">
              <p className="font-semibold">{e.title}</p>
              <time className="text-xs text-neutral-500">{new Date(e.date).toLocaleDateString()}</time>
            </div>
            {e.details && <p className="text-sm text-neutral-700 mt-1">{e.details}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AdminRecruitmentEditor({
  enabled,
  setEnabled,
  events,
  onChange,
}: {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  events: RecruitmentEvent[];
  onChange: (next: RecruitmentEvent[]) => void;
}) {
  const [draft, setDraft] = React.useState<RecruitmentEvent>({ date: "", title: "", type: "offer", details: "" });
  const add = () => {
    if (!draft.date || !draft.title) return;
    onChange([...events, draft]);
    setDraft({ date: "", title: "", type: "offer", details: "" });
  };
  const remove = (idx: number) => onChange(events.filter((_, i) => i !== idx));

  return (
    <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Admin: Recruitment Timeline</h3>
        <label className="text-sm inline-flex items-center gap-2">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Enable on profile
        </label>
      </div>

      <div className="mt-3 grid sm:grid-cols-5 gap-2 text-sm">
        <input type="date" className="rounded border px-2 py-1" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
        <select className="rounded border px-2 py-1" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as RecruitmentEventType })}>
          <option value="offer">Offer</option>
          <option value="visit">Visit</option>
          <option value="commit">Commit</option>
          <option value="camp">Camp</option>
          <option value="other">Other</option>
        </select>
        <input placeholder="Title (e.g., Offer: UCLA)" className="rounded border px-2 py-1 sm:col-span-2" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <button onClick={add} className="rounded bg-neutral-900 text-white px-3 py-1 font-medium">Add</button>
        <textarea placeholder="Details (optional)" className="rounded border px-2 py-1 sm:col-span-5" value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} />
      </div>

      {events.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-semibold mb-2">Current Events</h4>
          <ul className="space-y-2">
            {events.map((e, i) => (
              <li key={i} className="flex items-center justify-between rounded border p-2 text-sm">
                <span>
                  {new Date(e.date).toLocaleDateString()} — <b>{e.title}</b> {e.details ? `– ${e.details}` : ""}
                </span>
                <button onClick={() => remove(i)} className="text-red-600 text-xs">Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

// -----------------------------
// DEMO / "Test Cases"
// -----------------------------
function TestCaseBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border p-4 space-y-3">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export default function PlayerProfileTemplateDemoSuite() {
  // Test Case A: Uncommitted, KT Certified, no photo
  const [playerA, setPlayerA] = React.useState<PlayerHeaderProps>({
    name: "Player Name",
    classYear: "2026",
    school: "High School Name",
    cityState: "City, ST",
    committed: null,
    photoFile: null,
    photoPreview: "",
    certification: { tier: "kt_certified", evaluator: "KT Staff", date: "2025-09-20" },
  });
  const [ratingsA, setRatingsA] = React.useState<StarRating[]>([
    { source: "KT", stars: 4.6, score100: 98.0, blurb: "Elite power + accuracy" },
    { source: "Kohls", stars: 4.3, natRank: 7, stateRank: 1, stateCode: "CA", blurb: "Top 10 national prospect" },
    { source: "ChrisSailer", stars: 4.8, natRank: 1, stateRank: 1, stateCode: "CA", blurb: "#1 overall specialist" },
  ]);
  const [statsA, setStatsA] = React.useState<Season2025Stats>({ fg: { fgm: 0, fga: 0, long: 0 }, xp: { xpm: 0, xpa: 0 }, ko: { attempts: 0, touchbacks: 0 } });
  const [timelineEnabledA, setTimelineEnabledA] = React.useState(false);
  const [eventsA, setEventsA] = React.useState<RecruitmentEvent[]>([]);

  // Test Case B: Committed, KT Gold (NFL Potential), with photo preview and timeline
  const [playerB, setPlayerB] = React.useState<PlayerHeaderProps>({
    name: "Anderson Turner",
    classYear: "2026",
    school: "Valhalla High School",
    cityState: "El Cajon, CA",
    committed: { team: "UCLA", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/8/8b/UCLA_Bruins_script.svg" },
    photoFile: null,
    photoPreview: "",
    certification: { tier: "kt_gold", evaluator: "KT Staff", date: "2025-08-01", notes: "NFL leg talent" },
  });
  const [ratingsB, setRatingsB] = React.useState<StarRating[]>([
    { source: "KT", stars: 4.9, score100: 99.2, blurb: "Power 5 / NFL ceiling" },
    { source: "Kohls", stars: 4.6, natRank: 2, stateRank: 1, stateCode: "CA", link: "", blurb: "Top 3 national" },
    { source: "ChrisSailer", stars: 5.0, natRank: 1, stateRank: 1, stateCode: "CA", link: "", blurb: "#1 overall" },
  ]);
  const [statsB, setStatsB] = React.useState<Season2025Stats>({ fg: { fgm: 13, fga: 16, long: 53 }, xp: { xpm: 38, xpa: 38 }, ko: { attempts: 52, touchbacks: 41 } });
  const [timelineEnabledB, setTimelineEnabledB] = React.useState(true);
  const [eventsB, setEventsB] = React.useState<RecruitmentEvent[]>([
    { date: "2025-02-10", type: "offer", title: "Offer: Tennessee" },
    { date: "2025-03-14", type: "visit", title: "Visit: Utah" },
    { date: "2025-05-20", type: "commit", title: "Committed: UCLA" },
  ]);

  // Test Case C: Committed with explicit Scholarship / Preferred Walk-On status
  const [playerC, setPlayerC] = React.useState<PlayerHeaderProps>({
    name: "Diego Alvarez",
    classYear: "2027",
    school: "Mission Hills HS",
    cityState: "San Marcos, CA",
    committed: { team: "Boise State", logoUrl: "", status: "scholarship" },
    photoFile: null,
    photoPreview: "",
    certification: { tier: "kt_certified", evaluator: "KT Staff", date: "2025-07-10" },
  });
  const [ratingsC, setRatingsC] = React.useState<StarRating[]>([
    { source: "KT", stars: 4.2, score100: 92.0, blurb: "Strong upside" },
    { source: "Kohls", stars: 4.0, natRank: 15, stateRank: 3, stateCode: "CA" },
    { source: "ChrisSailer", stars: 4.1, natRank: 12, stateRank: 2, stateCode: "CA" },
  ]);
  const [statsC, setStatsC] = React.useState<Season2025Stats>({ fg: { fgm: 8, fga: 11, long: 48 }, xp: { xpm: 27, xpa: 28 }, ko: { attempts: 35, touchbacks: 20 } });

  // Test Case D: Committed with Preferred Walk-On status
  const [playerD, setPlayerD] = React.useState<PlayerHeaderProps>({
    name: "Marcus Reid",
    classYear: "2026",
    school: "Sunset HS",
    cityState: "Portland, OR",
    committed: { team: "Oregon State", logoUrl: "", status: "walk_on" },
    photoFile: null,
    photoPreview: "",
    certification: { tier: "kt_certified", evaluator: "KT Staff", date: "2025-06-01" },
  });
  const [ratingsD, setRatingsD] = React.useState<StarRating[]>([
    { source: "KT", stars: 3.9, score100: 88.0, blurb: "Developing" },
    { source: "Kohls", stars: 3.8, natRank: 24, stateRank: 5, stateCode: "OR" },
    { source: "ChrisSailer", stars: 3.7, natRank: 28, stateRank: 6, stateCode: "OR" },
  ]);
  const [statsD, setStatsD] = React.useState<Season2025Stats>({ fg: { fgm: 6, fga: 9, long: 45 }, xp: { xpm: 20, xpa: 21 }, ko: { attempts: 28, touchbacks: 12 } });

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* ===== Test Case A ===== */}
      <TestCaseBlock title="A) Uncommitted · KT Certified · No Photo">
        <PlayerHeroHeader {...playerA} />
        <RatingsComparison ratings={ratingsA} />
        <Stats2025Card stats={statsA} />
        {timelineEnabledA && <RecruitmentTimeline events={eventsA} />}

        <div className="grid gap-4 mt-4">
          <AdminPlayerInfoForm value={playerA} onChange={setPlayerA} />
          <AdminRatingsSliders ratings={ratingsA} onChange={setRatingsA} />
          <AdminStats2025Form value={statsA} onChange={setStatsA} />
          <AdminRecruitmentEditor enabled={timelineEnabledA} setEnabled={setTimelineEnabledA} events={eventsA} onChange={setEventsA} />
        </div>
      </TestCaseBlock>

      {/* ===== Test Case B ===== */}
      <TestCaseBlock title="B) Committed · KT GOLD (NFL Potential) · Photo + Timeline">
        <PlayerHeroHeader {...playerB} />
        <RatingsComparison ratings={ratingsB} />
        <Stats2025Card stats={statsB} />
        {timelineEnabledB && <RecruitmentTimeline events={eventsB} />}

        <div className="grid gap-4 mt-4">
          <AdminPlayerInfoForm value={playerB} onChange={setPlayerB} />
          <AdminRatingsSliders ratings={ratingsB} onChange={setRatingsB} />
          <AdminStats2025Form value={statsB} onChange={setStatsB} />
          <AdminRecruitmentEditor enabled={timelineEnabledB} setEnabled={setTimelineEnabledB} events={eventsB} onChange={setEventsB} />
        </div>
      </TestCaseBlock>

      {/* ===== Test Case C ===== */}
      <TestCaseBlock title="C) Committed · Scholarship Status Chip">
        <PlayerHeroHeader {...playerC} />
        <RatingsComparison ratings={ratingsC} />
        <Stats2025Card stats={statsC} />

        <div className="grid gap-4 mt-4">
          <AdminPlayerInfoForm value={playerC} onChange={setPlayerC} />
          <AdminRatingsSliders ratings={ratingsC} onChange={setRatingsC} />
          <AdminStats2025Form value={statsC} onChange={setStatsC} />
        </div>
      </TestCaseBlock>

      {/* ===== Test Case D ===== */}
      <TestCaseBlock title="D) Committed · Preferred Walk-On Status Chip">
        <PlayerHeroHeader {...playerD} />
        <RatingsComparison ratings={ratingsD} />
        <Stats2025Card stats={statsD} />

        <div className="grid gap-4 mt-4">
          <AdminPlayerInfoForm value={playerD} onChange={setPlayerD} />
          <AdminRatingsSliders ratings={ratingsD} onChange={setRatingsD} />
          <AdminStats2025Form value={statsD} onChange={setStatsD} />
        </div>
      </TestCaseBlock>
    </div>
  );
}
