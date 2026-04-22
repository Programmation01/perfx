import { useState, useEffect } from "react";

const SPORTS  = ["Basketball","Running","Football","Fitness","Natation","Cyclisme"];
const LEVELS  = ["Débutant","Intermédiaire","Avancé"];
const GOALS   = ["Prise de masse","Perte de poids","Endurance","Explosivité","Technique","Bien-être"];
const CHALLENGES = [
  { id:"c1", title:"100 abdos en 7 jours",       sport:"Fitness",    points:50, emoji:"💪" },
  { id:"c2", title:"5km en moins de 30min",       sport:"Running",    points:75, emoji:"🏃" },
  { id:"c3", title:"50 lancers francs réussis",   sport:"Basketball", points:60, emoji:"🏀" },
  { id:"c4", title:"30min de nage continue",      sport:"Natation",   points:65, emoji:"🏊" },
  { id:"c5", title:"100 squats en une séance",    sport:"Fitness",    points:55, emoji:"🦵" },
  { id:"c6", title:"10km à vélo sans pause",      sport:"Cyclisme",   points:70, emoji:"🚴" },
];

const ls = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const css = {
  app:{ background:"#08080f", minHeight:"100vh", color:"#fff", fontFamily:"'Segoe UI',sans-serif", display:"flex", flexDirection:"column", maxWidth:480, margin:"0 auto" },
  header:{ background:"linear-gradient(135deg,#0f0f1a,#1a1030)", padding:"16px 20px 12px", borderBottom:"1px solid #1a1a2e" },
  logo:{ fontSize:24, fontWeight:900, background:"linear-gradient(90deg,#f97316,#ef4444,#a855f7)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" },
  sub:{ fontSize:11, color:"#555", marginTop:2 },
  userBadge:{ display:"inline-block", marginTop:6, fontSize:12, color:"#f97316", fontWeight:700 },
  content:{ flex:1, padding:"16px 20px 80px", overflowY:"auto" },
  nav:{ display:"flex", background:"#0d0d1a", borderTop:"1px solid #1a1a2e", position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480 },
  navBtn:(a)=>({ flex:1, padding:"12px 4px 10px", border:"none", background:"none", color:a?"#f97316":"#444", fontSize:10, fontWeight:a?800:400, cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:2 }),
  navIcon:{ fontSize:20 },
  card:{ background:"#111827", border:"1px solid #1f2937", borderRadius:14, padding:16, marginBottom:12 },
  label:{ fontSize:11, color:"#6b7280", marginBottom:5, display:"block", textTransform:"uppercase", letterSpacing:"0.05em" },
  select:{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:9, padding:"10px 12px", color:"#fff", fontSize:14, marginBottom:10, outline:"none" },
  input:{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:9, padding:"10px 12px", color:"#fff", fontSize:14, marginBottom:10, boxSizing:"border-box", outline:"none" },
  btn:(disabled)=>({ width:"100%", padding:"13px", borderRadius:10, border:"none", background:disabled?"#1f2937":"linear-gradient(135deg,#f97316,#ef4444)", color:disabled?"#444":"#fff", fontWeight:800, fontSize:14, cursor:disabled?"not-allowed":"pointer", marginTop:4 }),
  sectionTitle:{ fontSize:17, fontWeight:800, marginBottom:14, color:"#f1f5f9" },
  dayCard:{ background:"#0f172a", border:"1px solid #1e293b", borderRadius:10, padding:14, marginBottom:8 },
  dayLabel:{ fontSize:13, fontWeight:800, color:"#fff", marginBottom:2 },
  dayTheme:{ fontSize:11, color:"#f97316", fontWeight:600, marginBottom:8 },
  exLine:{ fontSize:12, color:"#94a3b8", padding:"4px 0", borderBottom:"1px solid #1e293b" },
  tip:{ fontSize:12, color:"#9ca3af", padding:"6px 0", borderBottom:"1px solid #1e293b" },
  barBg:{ background:"#1f2937", borderRadius:3, height:5, marginBottom:8 },
  bar:(v)=>({ height:5, borderRadius:3, background:"linear-gradient(90deg,#f97316,#ef4444)", width:`${v*20}%`, transition:"width 0.3s" }),
  intensSlider:{ width:"100%", accentColor:"#f97316" },
  chCard:(done)=>({ background:"#111827", border:`1px solid ${done?"#14532d":"#1f2937"}`, borderRadius:12, padding:14, marginBottom:10, display:"flex", alignItems:"center", gap:12, opacity:done?0.75:1 }),
  chBtn:(done)=>({ padding:"8px 14px", borderRadius:8, border:"none", background:done?"#14532d":"#f97316", color:"#fff", fontWeight:700, fontSize:12, cursor:done?"default":"pointer", flexShrink:0 }),
  tag:{ display:"inline-block", padding:"3px 8px", borderRadius:20, fontSize:10, background:"#1f2937", color:"#9ca3af", marginRight:4 },
  rankRow:(i,me)=>({ display:"flex", alignItems:"center", gap:12, padding:"11px 0", borderBottom:"1px solid #111827", background:me?"rgba(249,115,22,0.04)":"none" }),
  medal:(i)=>({ width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:900, background:i===0?"linear-gradient(135deg,#f97316,#fbbf24)":i===1?"#374151":i===2?"#78350f":"#1f2937", color:"#fff", flexShrink:0 }),
  pill:(a)=>({ padding:"4px 12px", borderRadius:20, fontSize:12, fontWeight:700, background:a?"#f97316":"#1f2937", color:a?"#fff":"#6b7280", border:"none", cursor:"pointer", marginRight:6, marginBottom:6 }),
  empty:{ color:"#374151", fontSize:13, textAlign:"center", padding:"24px 0" },
};

export default function PerfX() {
  const [tab, setTab]         = useState("coach");
  const [form, setForm]       = useState({ sport:"", level:"", goal:"", days:"3" });
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions]   = useState([]);
  const [newSess, setNewSess]     = useState({ sport:"", duration:"", intensity:"3", note:"" });
  const [completed, setCompleted] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [username, setUsername]   = useState("");
  const [nameSet, setNameSet]     = useState(false);
  const [points, setPoints]       = useState(0);
  const [filterSport, setFilterSport] = useState("Tous");

  useEffect(() => {
    setProgram(ls.get("px-program"));
    setSessions(ls.get("px-sessions") || []);
    setCompleted(ls.get("px-done") || []);
    setLeaderboard(ls.get("px-lb") || []);
    const u = ls.get("px-user");
    if (u) { setUsername(u.name); setPoints(u.pts || 0); setNameSet(true); }
  }, []);

  async function generate() {
    if (!form.sport || !form.level || !form.goal) return;
    setLoading(true); setProgram(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sport:form.sport, level:form.level, goal:form.goal, days:form.days }),
      });
      const parsed = await res.json();
      setProgram(parsed);
      ls.set("px-program", parsed);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  function logSession() {
    if (!newSess.sport || !newSess.duration) return;
    const s = { ...newSess, date: new Date().toLocaleDateString("fr-FR"), id: Date.now() };
    const upd = [s, ...sessions].slice(0, 30);
    setSessions(upd); ls.set("px-sessions", upd);
    setNewSess({ sport:"", duration:"", intensity:"3", note:"" });
  }

  function doChallenge(ch) {
    if (completed.includes(ch.id)) return;
    const upd = [...completed, ch.id];
    setCompleted(upd); ls.set("px-done", upd);
    const np = points + ch.points;
    setPoints(np);
    if (nameSet) {
      ls.set("px-user", { name: username, pts: np });
      const lb2 = [...leaderboard.filter(e => e.n !== username), { n: username, p: np }]
        .sort((a, b) => b.p - a.p).slice(0, 20);
      setLeaderboard(lb2); ls.set("px-lb", lb2);
    }
  }

  function joinRanking() {
    if (!username.trim()) return;
    setNameSet(true);
    ls.set("px-user", { name: username, pts: points });
    const lb2 = [...leaderboard.filter(e => e.n !== username), { n: username, p: points }]
      .sort((a, b) => b.p - a.p).slice(0, 20);
    setLeaderboard(lb2); ls.set("px-lb", lb2);
  }

  const filteredSessions = filterSport === "Tous" ? sessions : sessions.filter(s => s.sport === filterSport);
  const canGen = !loading && form.sport && form.level && form.goal;

  return (
    <div style={css.app}>
      <div style={css.header}>
        <div style={css.logo}>⚡ PERF-X</div>
        <div style={css.sub}>Ta plateforme sport communautaire</div>
        {nameSet && <div style={css.userBadge}>👤 {username} · {points} pts</div>}
      </div>

      <div style={css.content}>
        {/* COACH IA */}
        {tab === "coach" && (
          <div>
            <div style={css.sectionTitle}>🤖 Coach IA</div>
            <div style={css.card}>
              {[["Sport", "sport", SPORTS], ["Niveau", "level", LEVELS], ["Objectif", "goal", GOALS]].map(([lbl, key, opts]) => (
                <div key={key}>
                  <label style={css.label}>{lbl}</label>
                  <select style={css.select} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}>
                    <option value="">Sélectionner</option>
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              <label style={css.label}>Séances / semaine</label>
              <select style={css.select} value={form.days} onChange={e => setForm({ ...form, days: e.target.value })}>
                {["2","3","4","5","6"].map(d => <option key={d}>{d} jours</option>)}
              </select>
              <button style={css.btn(!canGen)} onClick={generate} disabled={!canGen}>
                {loading ? "⏳ Génération en cours..." : "✨ Générer mon programme"}
              </button>
            </div>
            {program && (
              <div style={css.card}>
                <div style={{ fontWeight:900, fontSize:17, color:"#f97316", marginBottom:4 }}>{program.titre}</div>
                <div style={{ fontSize:12, color:"#9ca3af", marginBottom:14 }}>{program.resume}</div>
                {program.jours?.map((j, i) => (
                  <div key={i} style={css.dayCard}>
                    <div style={css.dayLabel}>{j.jour}</div>
                    <div style={css.dayTheme}>{j.theme}</div>
                    {j.exercices?.map((ex, k) => <div key={k} style={css.exLine}>· {ex}</div>)}
                  </div>
                ))}
                {program.conseils?.length > 0 && (
                  <div style={{ marginTop:14 }}>
                    <div style={{ fontSize:12, fontWeight:700, color:"#f97316", marginBottom:8 }}>💡 Conseils du coach</div>
                    {program.conseils.map((c, i) => <div key={i} style={css.tip}>→ {c}</div>)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SUIVI */}
        {tab === "suivi" && (
          <div>
            <div style={css.sectionTitle}>📊 Suivi de performances</div>
            <div style={css.card}>
              <label style={css.label}>Sport</label>
              <select style={css.select} value={newSess.sport} onChange={e => setNewSess({ ...newSess, sport:e.target.value })}>
                <option value="">Sélectionner</option>
                {SPORTS.map(s => <option key={s}>{s}</option>)}
              </select>
              <label style={css.label}>Durée (minutes)</label>
              <input style={css.input} type="number" placeholder="Ex: 45" value={newSess.duration} onChange={e => setNewSess({ ...newSess, duration:e.target.value })} />
              <label style={css.label}>Intensité : {newSess.intensity} / 5</label>
              <div style={css.barBg}><div style={css.bar(Number(newSess.intensity))} /></div>
              <input type="range" min="1" max="5" value={newSess.intensity} onChange={e => setNewSess({ ...newSess, intensity:e.target.value })} style={css.intensSlider} />
              <label style={css.label}>Note (optionnel)</label>
              <input style={css.input} placeholder="Ressenti, PR, objectif atteint..." value={newSess.note} onChange={e => setNewSess({ ...newSess, note:e.target.value })} />
              <button style={css.btn(!newSess.sport || !newSess.duration)} onClick={logSession}>+ Logger la séance</button>
            </div>
            <div>
              {sessions.length > 0 && (
                <div style={{ marginBottom:12 }}>
                  {["Tous", ...SPORTS].map(sp => (
                    <button key={sp} style={css.pill(filterSport === sp)} onClick={() => setFilterSport(sp)}>{sp}</button>
                  ))}
                </div>
              )}
              {filteredSessions.length === 0
                ? <div style={css.empty}>Aucune séance encore. Lance-toi !</div>
                : filteredSessions.map(s => (
                  <div key={s.id} style={{ ...css.card, padding:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between" }}>
                      <div>
                        <span style={{ fontWeight:700, fontSize:14 }}>{s.sport}</span>
                        <span style={{ color:"#9ca3af", fontSize:12, marginLeft:8 }}>{s.duration} min</span>
                      </div>
                      <span style={{ fontSize:11, color:"#374151" }}>{s.date}</span>
                    </div>
                    <div style={{ marginTop:6, display:"flex", gap:8 }}>
                      <span style={{ fontSize:11 }}>{"🔥".repeat(Number(s.intensity))}</span>
                      {s.note && <span style={{ fontSize:12, color:"#6b7280" }}>{s.note}</span>}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* CHALLENGES */}
        {tab === "challenges" && (
          <div>
            <div style={css.sectionTitle}>🔥 Challenges de la semaine</div>
            {CHALLENGES.map(ch => {
              const done = completed.includes(ch.id);
              return (
                <div key={ch.id} style={css.chCard(done)}>
                  <div style={{ fontSize:34 }}>{ch.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:6 }}>{ch.title}</div>
                    <span style={css.tag}>{ch.sport}</span>
                    <span style={{ fontSize:12, color:"#f97316", fontWeight:800 }}>+{ch.points} pts</span>
                  </div>
                  <button style={css.chBtn(done)} onClick={() => doChallenge(ch)} disabled={done}>
                    {done ? "✓ Fait" : "Valider"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* CLASSEMENT */}
        {tab === "classement" && (
          <div>
            <div style={css.sectionTitle}>🏅 Classement</div>
            {!nameSet && (
              <div style={css.card}>
                <div style={{ fontSize:13, color:"#9ca3af", marginBottom:10 }}>Entre ton pseudo pour apparaître dans le classement</div>
                <input style={css.input} placeholder="Ton pseudo Instagram..." value={username} onChange={e => setUsername(e.target.value)} />
                <button style={css.btn(!username.trim())} onClick={joinRanking} disabled={!username.trim()}>Rejoindre</button>
              </div>
            )}
            <div style={css.card}>
              {leaderboard.length === 0
                ? <div style={css.empty}>Aucun classement encore.<br />Complète un challenge !</div>
                : leaderboard.map((e, i) => {
                  const me = e.n === username;
                  return (
                    <div key={i} style={css.rankRow(i, me)}>
                      <div style={css.medal(i)}>{i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}</div>
                      <div style={{ flex:1, fontWeight:me?800:400, color:me?"#f97316":"#e2e8f0" }}>{me && "⚡ "}{e.n}</div>
                      <div style={{ fontWeight:800, color:"#f97316" }}>{e.p} pts</div>
                    </div>
                  );
                })
              }
            </div>
            {nameSet && (
              <div style={{ ...css.card, textAlign:"center" }}>
                <div style={{ fontSize:12, color:"#6b7280", marginBottom:4 }}>Tes points totaux</div>
                <div style={{ fontSize:36, fontWeight:900, background:"linear-gradient(90deg,#f97316,#ef4444)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{points}</div>
              </div>
            )}
          </div>
        )}
      </div>

      <nav style={css.nav}>
        {[{id:"coach",icon:"🤖",label:"Coach IA"},{id:"suivi",icon:"📊",label:"Suivi"},{id:"challenges",icon:"🔥",label:"Challenges"},{id:"classement",icon:"🏅",label:"Classement"}].map(n => (
          <button key={n.id} style={css.navBtn(tab===n.id)} onClick={() => setTab(n.id)}>
            <span style={css.navIcon}>{n.icon}</span>
            {n.label}
          </button>
        ))}
      </nav>
    </div>
  );
}