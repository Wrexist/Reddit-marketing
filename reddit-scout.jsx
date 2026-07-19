import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Radar, ExternalLink, Copy, Check, X, RefreshCw, Settings2,
  ChevronDown, ChevronUp, AlertTriangle, Waves,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// PALETTE — dive-instrument panel
const C = {
  abyss: "#081420",      // page background
  hull: "#0E2233",       // card surface
  hullEdge: "#1B3A52",   // borders
  foam: "#E8F0F4",       // primary text
  mist: "#8FA8B8",       // secondary text
  gauge: "#F5B841",      // amber — scores, primary action
  gaugeDim: "#8A6820",
  ping: "#4FD1A5",       // sea-green — success / "helpful" tags
  alert: "#E2654F",      // warnings
};

// ─────────────────────────────────────────────────────────────
// CAMPAIGN CONFIG — from the marketing playbook
const REPLY_RULES = `Rules for every draft:
(1) NEVER include a link or URL of any kind.
(2) Answer the person's actual question first with genuinely useful, specific content. If recommending games, honestly recommend 1-2 OTHER real games first (use the competitor list provided, or a better fit you know), and only mention ours if it truly fits what they asked.
(3) Disclose bias naturally when mentioning our game, e.g. "i built this one so obviously biased, but".
(4) Write casually like a real redditor talking to a friend: lowercase is fine, plain words, no marketing language, no exclamation marks, no em-dashes, no "game-changer" type phrases. Match the tone of the subreddit.
(5) Keep it under 110 words.
(6) If our game is NOT genuinely relevant, set mentions_game false and write a purely helpful reply with zero product mention. These build the account and are valuable.`;

const GAMES = {
  singularity: {
    name: "Singularity",
    short: "Singularity",
    color: "#B48CFF",
    pitch:
      "Premium AI-compute tycoon / incremental game. You grow a single rented server closet into a planet-scale compute cluster, running the intelligence explosion: a three-resource economy with real tradeoffs and a prestige system framed as paradigm shifts. One-time purchase, no ads, no timers, no predatory IAP.",
    competitors: ["Universal Paperclips", "Kittens Game", "A Dark Room"],
    subreddits: ["incremental_games", "tycoon", "iosgaming", "AndroidGaming", "singularity", "artificial"],
    keywords: [
      "idle game", "incremental game", "tycoon", "games like universal paperclips",
      "paperclips", "ai game", "agi game", "premium ios", "no ads", "recommend",
      "intelligence explosion", "recursive self-improvement",
    ],
  },
  silicon: {
    name: "Silicon: Tech Tycoon",
    short: "Silicon",
    color: "#5BB8F5",
    pitch:
      "Premium isometric tech-company tycoon on iOS ($8.99, cosmetic DLC only, no ads or timers). Signature feature: a parametric device engine, so every phone/device is generated live from the player's spec choices instead of fixed sprites. Deep management sim: R&D tradeoffs, supply chains, product lines.",
    competitors: ["Game Dev Tycoon", "Software Inc", "Mad Games Tycoon 2"],
    subreddits: ["tycoon", "BaseBuildingGames", "managementgames", "iosgaming", "AndroidGaming", "incremental_games"],
    keywords: [
      "games like game dev tycoon", "tycoon", "management game", "business sim",
      "premium mobile", "recommend", "capitalism lab", "sim game ios", "company simulator",
    ],
  },
  deep_life: {
    name: "Deep Life Simulator",
    short: "Deep Life",
    color: "#4FD1A5",
    pitch:
      "A life simulator positioned against BitLife on DEPTH: choices compound across decades instead of ending when the event popup closes. 20+ real career paths, a dynamic stock market you can build wealth in, multi-generation family trees, and an underground economy for the risky path. Mobile, built in Expo/TypeScript.",
    competitors: ["BitLife", "InstLife", "Alter Ego"],
    subreddits: ["BitLifeApp", "SimulationGames", "gamingsuggestions", "iosgaming", "AndroidGaming"],
    keywords: [
      "bitlife", "life simulator", "life sim", "games like bitlife",
      "bitlife alternative", "bitlife boring", "text based life", "recommend",
    ],
  },
  dynasty: {
    name: "Dynasty Manager",
    short: "Dynasty",
    color: "#7FD858",
    pitch:
      "Mobile-first football (soccer) club management sim. A full 20-team league, deep tactics, a living transfer market, and season-by-season simulation. The Football Manager feel without the desktop bulk, playable on a commute.",
    competitors: ["Football Manager Mobile", "Soccer Manager", "Top Eleven"],
    subreddits: ["footballmanagergames", "WeAreTheChampions", "iosgaming", "AndroidGaming", "gamingsuggestions"],
    keywords: [
      "football manager", "fm mobile", "soccer management", "football management game",
      "games like football manager", "management game", "recommend",
    ],
  },
  esports: {
    name: "Esports Simulator",
    short: "Esports",
    color: "#E86A8E",
    pitch:
      "An esports team-management sim heading to Steam. Run an org through an FPS match engine, a player transfer market, and a full tournament calendar. Scout talent, set strategies, and build a dynasty from open qualifiers to the world stage.",
    competitors: ["Esports Life Tycoon", "Motorsport Manager", "Football Manager"],
    subreddits: ["gamingsuggestions", "managementgames", "esports", "incremental_games", "SteamGameSwap"],
    keywords: [
      "esports manager", "esports sim", "team management game", "management sim",
      "games like esports life", "steam management game", "recommend",
    ],
  },
  motorsport: {
    name: "Motorsports Manager",
    short: "Motorsport",
    color: "#FF7A45",
    pitch:
      "A fictional open-wheel racing team-management game. Own the strategy: live pit calls, long-term car development, and a full championship calendar. The tension of race day without needing a real-world license or a wiki open on the side.",
    competitors: ["Motorsport Manager", "iGP Manager", "Golden Lap"],
    subreddits: ["gamingsuggestions", "managementgames", "iosgaming", "AndroidGaming", "formula1"],
    keywords: [
      "motorsport manager", "racing management", "f1 management game",
      "games like motorsport manager", "team management game", "management game", "recommend",
    ],
  },
  crypto: {
    name: "Crypto Startup",
    short: "Crypto",
    color: "#E0B84B",
    pitch:
      "A crypto-startup simulation game with 3D visuals. Bootstrap a token from a garage project to a market mover: ship product, survive the volatility, manage a team through booms and rug-pull-adjacent chaos. A satirical, systems-driven tycoon, not financial advice.",
    competitors: ["AdVenture Capitalist", "Bitcoin Billionaire", "Universal Paperclips"],
    subreddits: ["incremental_games", "gamingsuggestions", "iosgaming", "AndroidGaming", "tycoon"],
    keywords: [
      "crypto game", "startup simulator", "startup tycoon", "crypto tycoon",
      "idle game", "incremental game", "recommend",
    ],
  },
};

const MAX_CANDIDATES_PER_GAME = 8;
const MAX_AGE_HOURS = 48;
const BATCH_SIZE = 4;

// ─────────────────────────────────────────────────────────────
// HELPERS
const hoursAgo = (utc) => (Date.now() / 1000 - utc) / 3600;
const ageLabel = (utc) => {
  const h = hoursAgo(utc);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))}m ago`;
  if (h < 24) return `${Math.round(h)}h ago`;
  return `${Math.round(h / 24)}d ago`;
};
const todayKey = () => new Date().toISOString().slice(0, 10);

async function fetchSub(game) {
  const multi = GAMES[game].subreddits.join("+");
  const res = await fetch(
    `https://www.reddit.com/r/${multi}/new.json?limit=75&raw_json=1`
  );
  if (!res.ok) throw new Error(`Reddit returned ${res.status}`);
  const json = await res.json();
  return json.data.children.map((c) => c.data);
}

function matchesKeywords(post, keywords) {
  const t = `${post.title} ${post.selftext || ""}`.toLowerCase();
  return keywords.some((k) => t.includes(k.toLowerCase()));
}

// The live-sweep drafting runs inside the Claude artifact runtime, which
// exposes window.claude.complete(prompt) -> Promise<string>. That is the only
// sanctioned way to reach a model from here; calling api.anthropic.com directly
// from the browser fails on CORS and would leak a key. For unattended 24/7
// coverage, run scout.py (the GitHub Actions engine) and point the FEED URL at
// its leads.json instead.
async function claudeComplete(prompt) {
  if (!window.claude || typeof window.claude.complete !== "function") {
    throw new Error(
      "live drafting needs the Claude runtime — use the 24/7 FEED instead"
    );
  }
  return window.claude.complete(prompt);
}

function pitchFor(g, gameId, wedge) {
  return gameId === "deep_life" && wedge ? `${g.pitch} Its unique wedge: ${wedge}` : g.pitch;
}

function competitorLine(g) {
  return g.competitors && g.competitors.length
    ? `Honest games you can recommend before ours: ${g.competitors.join(", ")}.\n`
    : "";
}

async function claudeEvaluate(gameId, candidates, wedge) {
  const g = GAMES[gameId];
  const pitch = pitchFor(g, gameId, wedge);

  const threads = candidates
    .map(
      (p, i) =>
        `THREAD ${i}\nid: ${p.id}\nsubreddit: r/${p.subreddit}\ntitle: ${p.title}\nbody: ${(p.selftext || "(no body)").slice(0, 1200)}`
    )
    .join("\n\n");

  const prompt = `You help a solo indie game dev (Isac, Sweden, also runs a commercial diving company) participate authentically on Reddit. Never spammy.

Our game: ${g.name}. ${pitch}
${competitorLine(g)}
${REPLY_RULES}

Evaluate these Reddit threads:

${threads}

Respond with ONLY a JSON array, no markdown fences, one object per thread:
[{"id":"...","score":<1-10 how valuable replying is; 10 = someone explicitly asking for a game exactly like ours; 1 = irrelevant or replying would look like spam>,"reason":"<one short phrase on why this score>","mentions_game":<bool>,"draft":"<the reply following every rule>"}]`;

  const text = await claudeComplete(prompt);
  const clean = text.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("[");
  const end = clean.lastIndexOf("]");
  return JSON.parse(clean.slice(start, end + 1));
}

async function claudeRegenerate(lead, wedge) {
  const g = GAMES[lead.game];
  const pitch = pitchFor(g, lead.game, wedge);
  const prompt = `You help a solo indie game dev reply authentically on Reddit.

Our game: ${g.name}. ${pitch}
${competitorLine(g)}
${REPLY_RULES}

Thread in r/${lead.sub}:
title: ${lead.title}
body: ${(lead.body || "(no body)").slice(0, 1200)}

Previous draft (write something with a DIFFERENT angle, don't reuse its structure):
${lead.draft}

Respond with ONLY the new reply text, nothing else.`;
  const text = await claudeComplete(prompt);
  return (text || "").trim();
}

// ─────────────────────────────────────────────────────────────
// SMALL COMPONENTS
function ScoreGauge({ score }) {
  const pct = score / 10;
  const r = 16;
  const circ = 2 * Math.PI * r;
  const color = score >= 8 ? C.gauge : score >= 6 ? C.ping : C.mist;
  return (
    <div className="relative flex-shrink-0" style={{ width: 44, height: 44 }}>
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} fill="none" stroke={C.hullEdge} strokeWidth="3" />
        <circle
          cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeLinecap="round" strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold"
        style={{ color }}
      >
        {score}
      </div>
    </div>
  );
}

function SonarSweep() {
  return (
    <span className="relative inline-flex items-center justify-center mr-2" style={{ width: 18, height: 18 }}>
      <span
        className="absolute rounded-full animate-ping"
        style={{ width: 14, height: 14, backgroundColor: C.ping, opacity: 0.4 }}
      />
      <Waves size={14} style={{ color: C.ping }} />
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
export default function RedditScout() {
  const [leads, setLeads] = useState([]);
  const [handled, setHandled] = useState({});
  const allEnabled = () => Object.fromEntries(Object.keys(GAMES).map((k) => [k, true]));
  const [settings, setSettings] = useState({ minScore: 6, wedge: "", feedUrl: "", enabled: allEnabled() });
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [filter, setFilter] = useState("all");
  const [scanning, setScanning] = useState(false);
  const [phase, setPhase] = useState("");
  const [errors, setErrors] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [regenId, setRegenId] = useState(null);
  const [lastScan, setLastScan] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef(null);

  // ── persistence
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("scout-v1");
        if (r?.value) {
          const s = JSON.parse(r.value);
          if (s.leads) setLeads(s.leads);
          if (s.handled) setHandled(s.handled);
          if (s.settings)
            setSettings((p) => ({
              ...p,
              ...s.settings,
              // any game added since this state was saved defaults to ON
              enabled: { ...allEnabled(), ...(s.settings.enabled || {}) },
            }));
          if (s.lastScan) setLastScan(s.lastScan);
        }
      } catch (e) { /* first run — nothing saved yet */ }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await window.storage.set(
          "scout-v1",
          JSON.stringify({ leads: leads.slice(0, 120), handled, settings, lastScan })
        );
      } catch (e) { /* storage hiccup — state stays in memory */ }
    }, 600);
  }, [leads, handled, settings, lastScan, loaded]);

  // ── scanning
  const scan = useCallback(async () => {
    setScanning(true);
    setErrors([]);
    const newLeads = [];
    const errs = [];
    const seen = new Set(leads.map((l) => l.id));

    for (const gameId of Object.keys(GAMES)) {
      if (!settings.enabled[gameId]) continue;
      const g = GAMES[gameId];
      try {
        setPhase(`Pinging ${g.subreddits.map((s) => "r/" + s).join(", ")}…`);
        const posts = await fetchSub(gameId);
        const candidates = posts
          .filter(
            (p) =>
              !seen.has(p.id) &&
              !handled[p.id] &&
              hoursAgo(p.created_utc) <= MAX_AGE_HOURS &&
              !p.stickied &&
              matchesKeywords(p, g.keywords)
          )
          .slice(0, MAX_CANDIDATES_PER_GAME);
        candidates.forEach((p) => seen.add(p.id));

        for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
          const batch = candidates.slice(i, i + BATCH_SIZE);
          setPhase(`${g.short}: drafting replies (${Math.min(i + BATCH_SIZE, candidates.length)}/${candidates.length})…`);
          try {
            const evals = await claudeEvaluate(gameId, batch, settings.wedge);
            for (const ev of evals) {
              const post = batch.find((p) => p.id === ev.id);
              if (!post || ev.score < settings.minScore) continue;
              newLeads.push({
                id: post.id,
                game: gameId,
                sub: post.subreddit,
                title: post.title,
                body: post.selftext || "",
                url: `https://reddit.com${post.permalink}`,
                created: post.created_utc,
                comments: post.num_comments,
                score: ev.score,
                reason: ev.reason || "",
                mentions: !!ev.mentions_game,
                draft: ev.draft,
              });
            }
          } catch (e) {
            errs.push(`${g.short}: drafting failed (${e.message})`);
          }
        }
      } catch (e) {
        errs.push(`${g.short}: couldn't reach Reddit (${e.message}). Try again in a minute.`);
      }
    }

    setLeads((prev) =>
      [...newLeads, ...prev]
        .sort((a, b) => b.score - a.score || b.created - a.created)
        .slice(0, 120)
    );
    setErrors(errs);
    setLastScan(Date.now());
    setPhase("");
    setScanning(false);
  }, [leads, handled, settings]);

  // ── 24/7 feed sync (pulls leads.json published by the GitHub Actions engine)
  const syncFeed = useCallback(async () => {
    const feed = (settings.feedUrl || "").trim();
    if (!feed) return;
    setSyncing(true);
    try {
      const bust = feed + (feed.includes("?") ? "&" : "?") + "t=" + Date.now();
      const res = await fetch(bust);
      if (!res.ok) throw new Error(`feed returned ${res.status}`);
      const incoming = await res.json();
      if (!Array.isArray(incoming)) throw new Error("feed is not a lead list");
      setLeads((prev) => {
        const ids = new Set(prev.map((l) => l.id));
        const fresh = incoming.filter(
          (l) => l && l.id && l.draft && !ids.has(l.id) && !handled[l.id]
        );
        return [...fresh, ...prev]
          .sort((a, b) => b.score - a.score || b.created - a.created)
          .slice(0, 120);
      });
      setLastSync(Date.now());
    } catch (e) {
      setErrors((er) => [
        ...er,
        "Couldn't reach the 24/7 feed. Check the feed URL in settings and that the repo is public.",
      ]);
    }
    setSyncing(false);
  }, [settings.feedUrl, handled]);

  // auto-pull the feed every time the app opens
  useEffect(() => {
    if (loaded && settings.feedUrl) syncFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // ── actions
  const copyDraft = async (lead) => {
    try {
      await navigator.clipboard.writeText(lead.draft);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = lead.draft;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const mark = (lead, status) =>
    setHandled((h) => ({
      ...h,
      [lead.id]: { status, day: todayKey(), mentions: lead.mentions, sub: lead.sub, game: lead.game },
    }));

  const regenerate = async (lead) => {
    setRegenId(lead.id);
    try {
      const draft = await claudeRegenerate(lead, settings.wedge);
      if (draft) setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, draft } : l)));
    } catch (e) {
      setErrors((er) => [...er, "Couldn't regenerate that draft. Try again."]);
    }
    setRegenId(null);
  };

  // ── derived
  const visible = leads.filter(
    (l) => !handled[l.id] && (filter === "all" || l.game === filter)
  );
  const postedToday = Object.values(handled).filter(
    (h) => h.status === "posted" && h.day === todayKey()
  );
  const mentionsToday = postedToday.filter((h) => h.mentions).length;
  const subCounts = postedToday.reduce((m, h) => ((m[h.sub] = (m[h.sub] || 0) + 1), m), {});
  const overposted = Object.entries(subCounts).filter(([, n]) => n >= 2);

  // ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ backgroundColor: C.abyss, color: C.foam }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;700&display=swap');
        .display { font-family: 'Space Grotesk', system-ui, sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }
        * { -webkit-tap-highlight-color: transparent; }
        @media (prefers-reduced-motion: reduce) { .animate-ping { animation: none; } }
      `}</style>

      <div className="max-w-2xl mx-auto px-4 pb-24">
        {/* HEADER */}
        <header className="pt-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Radar size={26} style={{ color: C.gauge }} />
            <div>
              <h1 className="display text-xl font-bold tracking-wide" style={{ letterSpacing: "0.06em" }}>
                REDDIT SCOUT
              </h1>
              <p className="font-mono text-xs" style={{ color: C.mist }}>
                {lastScan ? `last sweep ${ageLabel(lastScan / 1000)}` : "no sweeps yet"}
                {" · "}
                {postedToday.length} posted today
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings((s) => !s)}
            aria-label="Settings"
            className="p-2 rounded-lg"
            style={{ backgroundColor: showSettings ? C.hullEdge : C.hull, border: `1px solid ${C.hullEdge}` }}
          >
            <Settings2 size={18} style={{ color: C.mist }} />
          </button>
        </header>

        {/* GUARDRAILS */}
        {(mentionsToday >= 3 || overposted.length > 0) && (
          <div
            className="mb-4 px-4 py-3 rounded-xl flex gap-3 items-start text-sm"
            style={{ backgroundColor: "#2A1610", border: `1px solid ${C.alert}` }}
          >
            <AlertTriangle size={18} style={{ color: C.alert }} className="flex-shrink-0 mt-0.5" />
            <div style={{ color: "#F0B8AC" }}>
              {mentionsToday >= 3 && (
                <p>{mentionsToday} product mentions posted today. Playbook says space them out — switch to purely helpful comments for the rest of the day.</p>
              )}
              {overposted.map(([sub, n]) => (
                <p key={sub}>{n} posts in r/{sub} today. One per subreddit per day, max.</p>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {showSettings && (
          <div className="mb-4 p-4 rounded-xl space-y-4" style={{ backgroundColor: C.hull, border: `1px solid ${C.hullEdge}` }}>
            <div>
              <label className="font-mono text-xs block mb-2" style={{ color: C.mist }}>
                MINIMUM SCORE TO SURFACE · {settings.minScore}
              </label>
              <input
                type="range" min="4" max="9" value={settings.minScore}
                onChange={(e) => setSettings((s) => ({ ...s, minScore: +e.target.value }))}
                className="w-full"
                style={{ accentColor: C.gauge }}
              />
            </div>
            <div>
              <label className="font-mono text-xs block mb-2" style={{ color: C.mist }}>
                DEEP LIFE SIMULATOR — YOUR WEDGE VS BITLIFE
              </label>
              <textarea
                value={settings.wedge}
                onChange={(e) => setSettings((s) => ({ ...s, wedge: e.target.value }))}
                placeholder="e.g. relationships remember everything; a choice at 20 reshapes your options at 50…"
                rows={2}
                className="w-full rounded-lg p-3 text-sm outline-none"
                style={{ backgroundColor: C.abyss, border: `1px solid ${C.hullEdge}`, color: C.foam }}
              />
            </div>
            <div>
              <label className="font-mono text-xs block mb-2" style={{ color: C.mist }}>
                24/7 FEED URL (leads.json from your scout repo)
              </label>
              <input
                type="url"
                value={settings.feedUrl}
                onChange={(e) => setSettings((s) => ({ ...s, feedUrl: e.target.value }))}
                placeholder="https://raw.githubusercontent.com/you/reddit-scout/main/leads.json"
                className="w-full rounded-lg p-3 text-sm outline-none font-mono"
                style={{ backgroundColor: C.abyss, border: `1px solid ${C.hullEdge}`, color: C.foam }}
              />
              <p className="text-xs mt-1.5 leading-relaxed" style={{ color: C.mist }}>
                With this set, the GitHub engine scans every 2 hours around the clock and this app opens pre-loaded. Leave empty to only use live sweeps.
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(GAMES).map(([id, g]) => (
                <button
                  key={id}
                  onClick={() => setSettings((s) => ({ ...s, enabled: { ...s.enabled, [id]: !s.enabled[id] } }))}
                  className="px-3 py-1.5 rounded-full font-mono text-xs"
                  style={{
                    border: `1px solid ${settings.enabled[id] ? g.color : C.hullEdge}`,
                    color: settings.enabled[id] ? g.color : C.mist,
                    opacity: settings.enabled[id] ? 1 : 0.5,
                  }}
                >
                  {settings.enabled[id] ? "● " : "○ "}{g.short}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SCAN BUTTON */}
        <div className="flex gap-2 mb-2">
          <button
            onClick={scan}
            disabled={scanning}
            className="flex-1 py-4 rounded-xl display font-bold text-base tracking-wide flex items-center justify-center"
            style={{
              backgroundColor: scanning ? C.hull : C.gauge,
              color: scanning ? C.ping : "#1A1205",
              border: scanning ? `1px solid ${C.hullEdge}` : "none",
            }}
          >
            {scanning ? (<><SonarSweep />{phase || "Sweeping…"}</>) : "RUN SWEEP"}
          </button>
          {settings.feedUrl && (
            <button
              onClick={syncFeed}
              disabled={syncing}
              className="px-4 rounded-xl display font-bold text-sm tracking-wide flex flex-col items-center justify-center"
              style={{ border: `1px solid ${C.ping}`, color: C.ping, backgroundColor: syncing ? C.hull : "transparent" }}
            >
              <RefreshCw size={16} className={syncing ? "animate-spin mb-1" : "mb-1"} />
              FEED
            </button>
          )}
        </div>
        <p className="font-mono text-xs text-center mb-4" style={{ color: C.mist }}>
          {settings.feedUrl
            ? `24/7 engine active · feed ${lastSync ? "synced " + ageLabel(lastSync / 1000) : "not synced yet"} · you post everything yourself`
            : `scans the last ${MAX_AGE_HOURS}h across ${Object.values(GAMES).flatMap((g) => g.subreddits).filter((s, i, a) => a.indexOf(s) === i).length} subreddits · you post everything yourself`}
        </p>

        {errors.map((e, i) => (
          <p key={i} className="text-sm mb-2 px-1" style={{ color: C.alert }}>{e}</p>
        ))}

        {/* FILTERS */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {[["all", "All", C.foam], ...Object.entries(GAMES).map(([id, g]) => [id, g.short, g.color])].map(
            ([id, label, color]) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className="px-3 py-1.5 rounded-full font-mono text-xs whitespace-nowrap"
                style={{
                  backgroundColor: filter === id ? C.hull : "transparent",
                  border: `1px solid ${filter === id ? color : C.hullEdge}`,
                  color: filter === id ? color : C.mist,
                }}
              >
                {label}
                {id !== "all" && ` · ${leads.filter((l) => !handled[l.id] && l.game === id).length}`}
              </button>
            )
          )}
        </div>

        {/* LEADS */}
        {visible.length === 0 && !scanning && (
          <div className="text-center py-16">
            <Waves size={32} style={{ color: C.hullEdge }} className="mx-auto mb-3" />
            <p style={{ color: C.mist }} className="text-sm">
              {leads.length === 0
                ? "Quiet water. Run a sweep to find threads worth replying to."
                : "All surfaced leads handled. Run a fresh sweep."}
            </p>
          </div>
        )}

        <div className="space-y-3">
          {visible.map((lead) => {
            const g = GAMES[lead.game];
            const expanded = expandedId === lead.id;
            return (
              <article
                key={lead.id}
                className="rounded-xl p-4"
                style={{ backgroundColor: C.hull, border: `1px solid ${C.hullEdge}` }}
              >
                {/* meta row */}
                <div className="flex items-start gap-3 mb-3">
                  <ScoreGauge score={lead.score} />
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs mb-1 flex items-center gap-2 flex-wrap">
                      <span style={{ color: g.color }}>{g.short}</span>
                      <span style={{ color: C.mist }}>r/{lead.sub} · {ageLabel(lead.created)} · {lead.comments} comments</span>
                      {!lead.mentions && (
                        <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#0F2E26", color: C.ping }}>
                          helpful only
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-semibold leading-snug">{lead.title}</h2>
                    {lead.reason && (
                      <p className="font-mono text-xs mt-1 italic" style={{ color: C.mist }}>
                        why: {lead.reason}
                      </p>
                    )}
                  </div>
                </div>

                {/* post body */}
                {lead.body && (
                  <div className="mb-3">
                    <p className="text-sm leading-relaxed" style={{ color: C.mist }}>
                      {expanded ? lead.body.slice(0, 2000) : lead.body.slice(0, 160) + (lead.body.length > 160 ? "…" : "")}
                    </p>
                    {lead.body.length > 160 && (
                      <button
                        onClick={() => setExpandedId(expanded ? null : lead.id)}
                        className="font-mono text-xs mt-1 flex items-center gap-1"
                        style={{ color: C.ping }}
                      >
                        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        {expanded ? "less" : "read full post"}
                      </button>
                    )}
                  </div>
                )}

                {/* draft */}
                <div
                  className="rounded-lg p-3 mb-3 text-sm leading-relaxed"
                  style={{ backgroundColor: C.abyss, border: `1px dashed ${C.hullEdge}`, whiteSpace: "pre-wrap" }}
                >
                  {lead.draft}
                </div>

                {/* actions */}
                <div className="flex gap-2 flex-wrap">
                  <a
                    href={lead.url} target="_blank" rel="noopener noreferrer"
                    className="flex-1 min-w-32 py-2.5 rounded-lg font-mono text-xs font-bold flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: C.gauge, color: "#1A1205" }}
                  >
                    <ExternalLink size={14} /> Open thread
                  </a>
                  <button
                    onClick={() => copyDraft(lead)}
                    className="flex-1 min-w-32 py-2.5 rounded-lg font-mono text-xs font-bold flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor: copiedId === lead.id ? "#0F2E26" : "transparent",
                      border: `1px solid ${copiedId === lead.id ? C.ping : C.gauge}`,
                      color: copiedId === lead.id ? C.ping : C.gauge,
                    }}
                  >
                    {copiedId === lead.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === lead.id ? "Copied" : "Copy comment"}
                  </button>
                  <button
                    onClick={() => regenerate(lead)}
                    disabled={regenId === lead.id}
                    aria-label="New draft"
                    className="py-2.5 px-3 rounded-lg"
                    style={{ border: `1px solid ${C.hullEdge}`, color: C.mist }}
                  >
                    <RefreshCw size={14} className={regenId === lead.id ? "animate-spin" : ""} />
                  </button>
                  <button
                    onClick={() => mark(lead, "posted")}
                    aria-label="Mark posted"
                    className="py-2.5 px-3 rounded-lg"
                    style={{ border: `1px solid ${C.ping}`, color: C.ping }}
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => mark(lead, "skipped")}
                    aria-label="Skip"
                    className="py-2.5 px-3 rounded-lg"
                    style={{ border: `1px solid ${C.hullEdge}`, color: C.mist }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* FOOTER */}
        <p className="font-mono text-xs text-center mt-8" style={{ color: C.hullEdge }}>
          scout finds · claude drafts · you decide
        </p>
      </div>
    </div>
  );
}
