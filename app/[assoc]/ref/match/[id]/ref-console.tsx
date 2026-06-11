"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { AMBER, C, F } from "@/lib/design";
import { deleteEvent, finishMatch, logEvent, updateEventMinute } from "./actions";

// Ported from the prototype's LiveRefView (reference/CrescentCityLeague.jsx §3a).
// Data source swapped to match_events server actions; player attribution waits
// for rosters (team_players is empty in this slice), so events log unattributed.

const GAME_LEN = 90;

type EventRow = {
  id: string; type: "goal" | "own_goal" | "yellow" | "red"; team_id: string | null;
  minute: number | null; player_name: string | null;
};
type Team = { id: string; name: string };

function CardChip({ color }: { color: "Y" | "R" }) {
  return (
    <span
      style={{
        width: 9, height: 13, borderRadius: 2, display: "inline-block", flexShrink: 0,
        background: color === "R" ? C.accent : AMBER,
        border: color === "R" ? "none" : "1px solid rgba(0,0,0,0.14)",
      }}
    />
  );
}
const GoalDot = () => (
  <span style={{ width: 8, height: 8, borderRadius: 8, background: C.ink, display: "inline-block", flexShrink: 0 }} />
);

export function RefConsole({
  assoc,
  match,
  initialEvents,
  rosters,
  signedIn,
}: {
  assoc: string;
  match: {
    id: string; status: string; resultStatus: string; matchweek: number | null;
    venue: string | null; home: Team; away: Team;
  };
  initialEvents: EventRow[];
  rosters: Record<string, string[]>;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [recordMinutes, setRecordMinutes] = useState(true);
  const [cardPicker, setCardPicker] = useState<null | { color: "Y" | "R" }>(null);
  const [goalPicker, setGoalPicker] = useState<null | { team: Team }>(null);
  const [minuteEdit, setMinuteEdit] = useState<null | { id: string; value: string }>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const minute = Math.min(GAME_LEN, Math.floor(sec / 60) + 1);
  const mmss =
    String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");

  const events = initialEvents;
  const goals = events.filter((e) => e.type === "goal");
  const ownGoals = events.filter((e) => e.type === "own_goal");
  // an own goal is recorded against the offending team and credits the other side
  const hg =
    goals.filter((g) => g.team_id === match.home.id).length +
    ownGoals.filter((g) => g.team_id === match.away.id).length;
  const ag =
    goals.filter((g) => g.team_id === match.away.id).length +
    ownGoals.filter((g) => g.team_id === match.home.id).length;
  const teamName = (id: string | null) =>
    id === match.home.id ? match.home.name : id === match.away.id ? match.away.name : "";

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Something went wrong");
      router.refresh();
    });
  };

  const addEvent = (
    type: "goal" | "own_goal" | "yellow" | "red",
    teamId: string,
    playerName: string | null = null
  ) =>
    run(() => logEvent(assoc, match.id, type, teamId, recordMinutes && sec > 0 ? minute : null, playerName));
  // sheet always opens: roster names (if any) + Unknown + own-goal
  const tapGoal = (team: Team) => setGoalPicker({ team });
  const undoLastGoal = (teamId: string) => {
    const last = [...goals].reverse().find((g) => g.team_id === teamId);
    if (last) run(() => deleteEvent(assoc, match.id, last.id));
  };
  const finish = () =>
    run(async () => {
      const r = await finishMatch(assoc, match.id, hg, ag);
      if (r.ok) setSaved(true);
      return r;
    });

  const eyebrow = {
    fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700,
  } as const;
  const pill = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
    padding: "9px 15px", borderRadius: 11, cursor: "pointer", background: "#fff",
    border: "1px solid " + C.line, color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5,
  } as const;

  const sorted = [...events].sort((a, b) => {
    const ma = a.minute == null ? 1e9 : a.minute;
    const mb = b.minute == null ? 1e9 : b.minute;
    return mb - ma;
  });

  return (
    <div className="ccs-up">
      {/* referee hero stripe */}
      <div
        aria-hidden
        style={{
          height: 8, borderRadius: 4, marginBottom: 14,
          background: "repeating-linear-gradient(90deg,#FAFAFA 0 9px,#1C1C1C 9px 18px)",
          border: `1px solid ${C.line}`,
        }}
      />

      {/* top bar */}
      <div className="flex items-center justify-between">
        <Link
          href={`/${assoc}`}
          className="ccs-tap flex items-center"
          style={{ gap: 6, color: C.inkSoft, fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          <ArrowLeft size={15} /> Home
        </Link>
        {match.status === "final" ? (
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.ink }}>
            Final
          </span>
        ) : match.resultStatus === "submitted" || saved ? (
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.draw }}>
            Submitted
          </span>
        ) : match.resultStatus === "disputed" ? (
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.accent }}>
            Disputed
          </span>
        ) : running ? (
          <span
            className="flex items-center"
            style={{ gap: 6, fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.accent }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 9, background: C.accent }} /> Live
          </span>
        ) : (
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint }}>
            {sec > 0 ? "Paused" : "Not started"}
          </span>
        )}
      </div>

      {/* fixture line */}
      <div style={{ textAlign: "center", marginTop: 10, fontSize: 11.5, color: C.inkFaint, letterSpacing: 0.3 }}>
        Matchweek {match.matchweek ?? "—"}{match.venue ? ` · ${match.venue}` : ""}
      </div>

      {!signedIn && (
        <div
          style={{
            marginTop: 14, border: `1px solid ${C.line}`, background: "#FAFAF7",
            borderRadius: 12, padding: "12px 14px", fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5,
          }}
        >
          You&apos;re not signed in — events can&apos;t be saved.{" "}
          <Link href={`/${assoc}/login`} style={{ color: C.accent, fontWeight: 700, textDecoration: "none" }}>
            Sign in →
          </Link>
        </div>
      )}

      {/* clock card */}
      <div style={{ marginTop: 14, border: "1px solid " + C.line, borderRadius: 18, padding: "20px 18px 16px", textAlign: "center" }}>
        <div
          style={{
            fontFamily: F.display, fontWeight: 800, fontSize: 44, color: C.ink,
            fontVariantNumeric: "tabular-nums", lineHeight: 1, opacity: recordMinutes ? 1 : 0.35,
          }}
        >
          {mmss}
        </div>
        <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 5 }}>
          {recordMinutes
            ? running
              ? minute + "' of " + GAME_LEN + "'"
              : GAME_LEN + "-minute game"
            : "Manual timing — minutes off"}
        </div>
        <div className="flex" style={{ gap: 10, justifyContent: "center", marginTop: 15 }}>
          <button
            onClick={() => setRunning((r) => !r)}
            className="ccs-tap"
            style={{
              padding: "11px 34px", borderRadius: 12, border: running ? "1px solid " + C.line : "none",
              cursor: "pointer", background: running ? "#fff" : C.ink, color: running ? C.ink : "#fff",
              fontFamily: F.body, fontWeight: 700, fontSize: 15,
            }}
          >
            {running ? "Pause" : sec > 0 ? "Resume" : "Start"}
          </button>
          <button
            onClick={() => { setRunning(false); setSec(0); }}
            className="ccs-tap"
            style={{
              padding: "11px 18px", borderRadius: 12, cursor: "pointer", background: "#fff",
              border: "1px solid " + C.line, color: C.inkSoft, fontFamily: F.body, fontWeight: 600, fontSize: 14,
            }}
          >
            Reset
          </button>
        </div>
        <div
          className="flex items-center justify-center"
          style={{ gap: 9, marginTop: 16, paddingTop: 14, borderTop: "1px solid " + C.lineSoft }}
        >
          <span style={{ fontSize: 11.5, color: C.inkFaint, fontWeight: 600 }}>Stamp minutes on events</span>
          <button
            onClick={() => setRecordMinutes((v) => !v)}
            aria-label="Record minutes"
            className="ccs-tap"
            style={{
              width: 40, height: 23, borderRadius: 23, border: "none", cursor: "pointer",
              background: recordMinutes ? C.ink : C.cut, position: "relative", flexShrink: 0, transition: "background .2s",
            }}
          >
            <span
              style={{
                position: "absolute", top: 3, left: recordMinutes ? 20 : 3, width: 17, height: 17,
                borderRadius: 17, background: "#fff", transition: "left .2s", boxShadow: "0 1px 2px rgba(0,0,0,.25)",
              }}
            />
          </button>
        </div>
      </div>

      {/* scoreboard */}
      <div className="flex items-start" style={{ marginTop: 22 }}>
        {([
          [match.home, hg, 0],
          [match.away, ag, 1],
        ] as [Team, number, number][]).map(([team, g, idx]) => (
          <div
            key={team.id}
            style={{
              flex: 1, textAlign: "center", padding: idx === 0 ? "0 14px 0 0" : "0 0 0 14px",
              borderRight: idx === 0 ? "1px solid " + C.line : "none",
            }}
          >
            <div
              style={{
                fontFamily: F.display, fontWeight: 600, fontSize: 13, color: C.inkSoft,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}
            >
              {team.name}
            </div>
            <div
              style={{
                fontFamily: F.display, fontWeight: 800, fontSize: 50, lineHeight: 1, color: C.ink,
                fontVariantNumeric: "tabular-nums", margin: "6px 0 12px",
              }}
            >
              {g}
            </div>
            <button onClick={() => tapGoal(team)} disabled={pending} className="ccs-tap" style={pill}>
              <Plus size={15} /> Goal
            </button>
            <div style={{ height: 16, marginTop: 6 }}>
              {g > 0 && (
                <button
                  onClick={() => undoLastGoal(team.id)}
                  className="ccs-tap"
                  style={{
                    background: "none", border: "none", cursor: "pointer", color: C.inkFaint,
                    fontSize: 11.5, fontWeight: 600, fontFamily: F.body,
                  }}
                >
                  Undo last
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* cards */}
      <div className="flex items-center justify-center" style={{ gap: 9, marginTop: 6 }}>
        <button onClick={() => setCardPicker({ color: "Y" })} className="ccs-tap" style={pill}>
          <CardChip color="Y" /> Yellow
        </button>
        <button onClick={() => setCardPicker({ color: "R" })} className="ccs-tap" style={pill}>
          <CardChip color="R" /> Red
        </button>
      </div>

      {/* scorer picker sheet — roster + unattributed fallback */}
      {goalPicker && (
        <div
          onClick={() => setGoalPicker(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(10,10,10,0.32)", zIndex: 50, display: "flex", alignItems: "flex-end" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full"
            style={{
              maxWidth: 600, background: "#fff", borderRadius: "22px 22px 0 0",
              padding: "10px 18px 28px", maxHeight: "70vh", overflowY: "auto",
            }}
          >
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.cut, margin: "6px auto 16px" }} />
            <div style={{ ...eyebrow, marginBottom: 10 }}>Goal · {goalPicker.team.name} — who scored?</div>
            {(rosters[goalPicker.team.id] ?? []).map((name) => (
              <button
                key={name}
                onClick={() => {
                  addEvent("goal", goalPicker.team.id, name);
                  setGoalPicker(null);
                }}
                className="ccs-tap flex items-center justify-between w-full"
                style={{
                  background: "#fff", border: "1px solid " + C.line, borderRadius: 11, cursor: "pointer",
                  textAlign: "left", padding: "12px 14px", marginBottom: 8,
                }}
              >
                <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14.5, color: C.ink }}>{name}</span>
                <GoalDot />
              </button>
            ))}
            <button
              onClick={() => {
                addEvent("goal", goalPicker.team.id, null);
                setGoalPicker(null);
              }}
              className="ccs-tap w-full"
              style={{
                background: "#FAFAF7", border: "1px solid " + C.line, borderRadius: 11, cursor: "pointer",
                textAlign: "center", padding: "12px 14px", fontFamily: F.body, fontWeight: 600,
                fontSize: 13, color: C.inkFaint, fontStyle: "italic",
              }}
            >
              Unknown — set scorer later
            </button>
            <button
              onClick={() => {
                // recorded against the OTHER team; credits goalPicker.team
                const offender =
                  goalPicker.team.id === match.home.id ? match.away : match.home;
                addEvent("own_goal", offender.id, null);
                setGoalPicker(null);
              }}
              className="ccs-tap w-full"
              style={{
                marginTop: 8, background: "#FAFAF7", border: "1px solid " + C.line, borderRadius: 11,
                cursor: "pointer", textAlign: "center", padding: "12px 14px", fontFamily: F.body,
                fontWeight: 600, fontSize: 13, color: C.inkSoft,
              }}
            >
              Own goal by {goalPicker.team.id === match.home.id ? match.away.name : match.home.name}
            </button>
          </div>
        </div>
      )}

      {/* team picker sheet for cards */}
      {cardPicker && (
        <div
          onClick={() => setCardPicker(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(10,10,10,0.32)", zIndex: 50, display: "flex", alignItems: "flex-end" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full"
            style={{ maxWidth: 600, background: "#fff", borderRadius: "22px 22px 0 0", padding: "10px 18px 28px" }}
          >
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.cut, margin: "6px auto 16px" }} />
            <div style={{ ...eyebrow, marginBottom: 10 }}>
              {cardPicker.color === "R" ? "Red card" : "Yellow card"} — which team?
            </div>
            {[match.home, match.away].map((team) => (
              <button
                key={team.id}
                onClick={() => {
                  addEvent(cardPicker.color === "R" ? "red" : "yellow", team.id);
                  setCardPicker(null);
                }}
                className="ccs-tap flex items-center justify-between w-full"
                style={{
                  background: "#fff", border: "1px solid " + C.line, borderRadius: 11, cursor: "pointer",
                  textAlign: "left", padding: "13px 14px", marginBottom: 8,
                }}
              >
                <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 15, color: C.ink }}>{team.name}</span>
                <CardChip color={cardPicker.color} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* timeline */}
      <div style={{ marginTop: 26 }}>
        <div style={{ ...eyebrow, paddingBottom: 8, borderBottom: "1px solid " + C.line }}>Timeline</div>
        {sorted.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "16px 0", textAlign: "center" }}>
            Nothing logged yet.
          </div>
        ) : (
          sorted.map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between"
              style={{ padding: "11px 2px", borderBottom: "1px solid " + C.lineSoft }}
            >
              <span className="flex items-center" style={{ gap: 11, minWidth: 0 }}>
                {minuteEdit?.id === e.id ? (
                  <input
                    className="ccs-num"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={120}
                    autoFocus
                    value={minuteEdit.value}
                    onChange={(ev) => setMinuteEdit({ id: e.id, value: ev.target.value })}
                    onBlur={() => {
                      const v = minuteEdit.value === "" ? null : Math.max(0, Math.min(120, parseInt(minuteEdit.value, 10) || 0));
                      setMinuteEdit(null);
                      if (v !== e.minute) run(() => updateEventMinute(assoc, match.id, e.id, v));
                    }}
                    onKeyDown={(ev) => ev.key === "Enter" && (ev.target as HTMLInputElement).blur()}
                    style={{
                      width: 26, flexShrink: 0, textAlign: "left", border: "none",
                      borderBottom: `1.5px solid ${C.ink}`, background: "transparent", color: C.ink,
                      fontFamily: F.display, fontWeight: 700, fontSize: 13.5, outline: "none",
                      fontVariantNumeric: "tabular-nums", padding: 0,
                    }}
                  />
                ) : (
                  <button
                    onClick={() => setMinuteEdit({ id: e.id, value: e.minute == null ? "" : String(e.minute) })}
                    className="ccs-tap ccs-time"
                    style={{
                      background: "none", border: "none", cursor: "pointer", padding: 0,
                      fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: C.inkSoft,
                      fontVariantNumeric: "tabular-nums", width: 26, flexShrink: 0, textAlign: "left",
                    }}
                  >
                    {e.minute == null ? <span style={{ color: C.cut }}>–</span> : e.minute + "'"}
                  </button>
                )}
                {e.type === "goal" || e.type === "own_goal" ? (
                  <GoalDot />
                ) : (
                  <CardChip color={e.type === "red" ? "R" : "Y"} />
                )}
                <span style={{ minWidth: 0 }}>
                  <span
                    style={{
                      fontFamily: F.display, fontWeight: 500, fontSize: 14,
                      fontStyle: e.type === "goal" && !e.player_name ? "italic" : "normal",
                      color: e.type === "goal" && !e.player_name ? C.inkFaint : C.ink,
                    }}
                  >
                    {e.type === "goal"
                      ? e.player_name || "Unknown"
                      : e.type === "own_goal"
                      ? "Own goal"
                      : e.type === "red"
                      ? "Red card"
                      : "Yellow card"}
                  </span>
                  <span style={{ fontSize: 12, color: C.inkFaint }}> · {teamName(e.team_id)}</span>
                </span>
              </span>
              <button
                onClick={() => run(() => deleteEvent(assoc, match.id, e.id))}
                className="ccs-tap"
                style={{
                  background: "none", border: "none", cursor: "pointer", color: C.cut,
                  fontSize: 17, lineHeight: 1, padding: "0 4px",
                }}
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      {error && (
        <div style={{ marginTop: 14, fontSize: 12.5, color: C.loss, lineHeight: 1.5 }}>{error}</div>
      )}

      {/* finish — submits the result; a manager confirms it (MASTER §6) */}
      {saved ? (
        <Link
          href={`/${assoc}/match/${match.id}`}
          className="ccs-tap"
          style={{
            display: "block", textAlign: "center", width: "100%", marginTop: 26, padding: "15px 0",
            borderRadius: 14, background: C.ink, color: "#fff", textDecoration: "none",
            fontFamily: F.body, fontWeight: 700, fontSize: 16,
          }}
        >
          Submitted · view the match →
        </Link>
      ) : (
        <button
          onClick={finish}
          disabled={pending}
          className="ccs-tap"
          style={{
            width: "100%", marginTop: 26, padding: "15px 0", borderRadius: 14, border: "none",
            cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.body,
            fontWeight: 700, fontSize: 16, opacity: pending ? 0.6 : 1,
          }}
        >
          Submit result · {hg}–{ag}
        </button>
      )}
      <p style={{ color: C.inkFaint, fontSize: 11.5, marginTop: 12, lineHeight: 1.6, textAlign: "center" }}>
        Everything you log is saved to the match record. The result becomes official once a
        team or league manager confirms it.
      </p>
    </div>
  );
}
