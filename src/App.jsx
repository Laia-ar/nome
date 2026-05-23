import { useState, useEffect, useMemo, useRef, useCallback } from "react";

if (typeof document !== "undefined" && !document.getElementById("nfnt")) {
  const l = document.createElement("link"); l.id = "nfnt"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Outfit:wght@300;400;500&display=swap";
  document.head.appendChild(l);
}

// ── DATA ──────────────────────────────────────────────────────────────────────
const POOL = "ABCDEFILMNOPRSTUVZJQKY".split("");
const rand = () => POOL[Math.floor(Math.random() * POOL.length)];

const SOUND_CATALOG = [
  { label: "Abiertos", desc: "a, o — resonantes, cálidos, amplios", color: "#C44010",
    words: ["Lara","Ona","Cala","Maro","Bora","Dala","Aora","Nako","Tama","Oana"] },
  { label: "Agudos", desc: "i, e — livianos, precisos, altos", color: "#2A6B42",
    words: ["Kiri","Neri","Celi","Lis","Rim","Vei","Leit","Siel","Ines","Teri"] },
  { label: "Sibilantes", desc: "s, z, x — susurros, bordes, aire", color: "#5A7A9E",
    words: ["Zara","Cis","Xara","Sael","Zoe","Nix","Sixa","Zael","Nexo","Ixe"] },
  { label: "Percusivos", desc: "t, k, p — golpes, claridad, inicio", color: "#7A5A3A",
    words: ["Taka","Pita","Kota","Bako","Tat","Kipa","Talo","Pako","Kite","Tipa"] },
  { label: "Nasales", desc: "m, n, ñ — interiores, continuos, tibios", color: "#6A3A7A",
    words: ["Noma","Mina","Oman","Namu","Meno","Inma","Nomi","Meran","Nian","Mona"] },
  { label: "Fluidos", desc: "l, r — movimiento, agua, suavidad", color: "#3A7A6A",
    words: ["Lula","Rela","Lira","Arlo","Lore","Rilo","Lael","Rola","Lirel","Arol"] },
];

const FILO_STRATEGIES = [
  { icon: "◎", title: "Lo que te define", text: "Pensá en una acción que hacés sin que nadie te lo pida. Puede ser concreta —caminar, escuchar, arreglar cosas— o más abstracta —sostener, conectar, imaginar. Buscamos cómo esa acción se nombra en otras lenguas, especialmente en lenguas originarias latinoamericanas donde la acción y el nombre suelen ser lo mismo." },
  { icon: "○", title: "Personas que te marcaron", text: "Alguien de tu historia que haya dejado algo. No hace falta que sea un nombre propio: puede ser un apodo, una forma de llamarle, una sílaba de su nombre que resonaba distinto. ¿Hay algo ahí que te gustaría llevar?" },
  { icon: "◇", title: "Un nombre que ya existe", text: "¿Hay un nombre —tuyo, ajeno, de un lugar, de un objeto— que te resulte significativo? Podemos explorar sus raíces, buscar variaciones en otras lenguas, ver qué aparece cuando lo deformamos un poco o lo cruzamos con algo más." },
  { icon: "△", title: "Lo que querés transmitir", text: "No el nombre: la sensación. ¿Qué querés que alguien piense, sienta o entienda cuando escuche lo que estás nombrando? Empezamos por ahí y buscamos qué palabras en distintas lenguas cargan con eso." },
];

const SENS_CONSIGNA_STRATEGIES = [
  "Decí en voz alta las seis categorías —abiertos, agudos, sibilantes, percusivos, nasales, fluidos— y fijate cuál te resuena más en el cuerpo.",
  "Pensá en el nombre que estás buscando: ¿qué textura tiene que tener? ¿Suave o áspero? ¿Redondo o angular? ¿Liviano o con peso?",
  "Probá decir las palabras de una categoría en voz alta, de corrido. ¿Alguna hace algo que las otras no hacen?",
];

// ── CSS ────────────────────────────────────────────────────────────────────────
const CSS = `
:root{
  --bg:#F5F0E8;--paper:#EAE4D8;--o:#E8511A;--o-lt:#FCE9E0;
  --g:#2A6B42;--g-lt:#E2F0E8;--dark:#1C1714;--mid:#7A7268;
  --bdr:#D0C8BC;--fn-h:'Syne',sans-serif;--fn-b:'Outfit',sans-serif;
}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);overflow-x:hidden;color:var(--dark);font-family:var(--fn-b)}

/* ── SCREENS ── */
.screen{min-height:100vh;display:flex;flex-direction:column;align-items:flex-start;
  justify-content:center;padding:3rem 2rem;max-width:600px;margin:0 auto;animation:up .5s ease both}
@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}

/* ── LOGO ── */
.nome-logo{display:flex;align-items:center;gap:.6rem}
.cc-wrap{animation:cc-spin 22s linear infinite;transform-origin:center;display:block;flex-shrink:0}
@keyframes cc-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.nome-text{font-family:var(--fn-h);font-size:.78rem;font-weight:700;letter-spacing:.22em;
  text-transform:uppercase;color:var(--mid);display:flex}
.nome-text span{display:inline-block;animation:nbr 5s ease-in-out infinite}
.nome-text span:nth-child(1){animation-delay:0s}.nome-text span:nth-child(2){animation-delay:.4s}
.nome-text span:nth-child(3){animation-delay:.8s}.nome-text span:nth-child(4){animation-delay:1.2s}
@keyframes nbr{0%,100%{opacity:.45;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}

/* ── TYPE ── */
.ey{font-family:var(--fn-h);font-size:.6rem;font-weight:700;letter-spacing:.2em;
  text-transform:uppercase;color:var(--o);margin-bottom:.7rem}
.ey.g{color:var(--g)}
.h1{font-family:var(--fn-h);font-size:clamp(2.6rem,8vw,3.8rem);font-weight:800;
  line-height:1.04;letter-spacing:-.02em}
.h2{font-family:var(--fn-h);font-size:clamp(1.6rem,5vw,2.4rem);font-weight:800;
  line-height:1.08;letter-spacing:-.018em}
.div{width:36px;height:3px;background:var(--o);border-radius:2px;margin:1.3rem 0}
.div.g{background:var(--g)}
.body{font-size:.96rem;line-height:1.75;color:var(--mid);max-width:480px}

/* ── BUTTONS ── */
.btn{background:var(--o);border:none;color:white;font-family:var(--fn-h);font-size:.86rem;
  font-weight:700;padding:.72rem 1.7rem;cursor:pointer;letter-spacing:.08em;transition:all .2s;display:inline-block}
.btn:hover{background:#C44010;transform:translateY(-1px)}
.btn.g{background:var(--g)}.btn.g:hover{background:#1E5232}
.btn-o{background:transparent;border:1.5px solid var(--bdr);color:var(--mid);font-family:var(--fn-h);
  font-size:.84rem;font-weight:600;padding:.65rem 1.5rem;cursor:pointer;letter-spacing:.06em;
  transition:all .2s;display:inline-block}
.btn-o:hover{border-color:var(--o);color:var(--o)}
.row{display:flex;gap:.8rem;flex-wrap:wrap;align-items:center}

/* ── PATH CARDS ── */
.cards{display:flex;flex-direction:column;gap:.65rem;width:100%;margin-top:1.4rem}
.card{background:white;border:1.5px solid var(--bdr);padding:1.2rem 2.5rem 1.2rem 1.4rem;
  cursor:pointer;text-align:left;width:100%;position:relative;transition:all .25s;overflow:hidden}
.card::after{content:'→';position:absolute;right:1.2rem;top:50%;transform:translateY(-50%);
  color:var(--bdr);font-size:1.1rem;transition:all .25s}
.card:hover{border-color:var(--o);background:var(--o-lt)}
.card:hover::after{color:var(--o);right:.9rem}
.card-t{font-family:var(--fn-h);font-size:1.1rem;font-weight:700;margin-bottom:.28rem}
.card-d{font-size:.84rem;color:var(--mid)}
.card-glyph{position:absolute;right:2.8rem;top:50%;transform:translateY(-50%);
  font-size:3.5rem;opacity:.05;font-family:var(--fn-h);font-weight:800;pointer-events:none}

/* ── NAV ── */
.onepage{background:var(--bg);min-height:100vh}
.snav{position:sticky;top:0;z-index:100;background:rgba(245,240,232,.94);
  backdrop-filter:blur(8px);border-bottom:1px solid var(--bdr);
  display:flex;align-items:center;gap:.8rem;padding:.55rem 1.6rem}
.snav-back{background:none;border:none;font-family:var(--fn-b);font-size:.86rem;
  color:var(--mid);cursor:pointer;padding:.2rem 0;transition:color .2s}
.snav-back:hover{color:var(--o)}
.badge{font-family:var(--fn-h);font-size:.58rem;font-weight:700;letter-spacing:.16em;
  text-transform:uppercase;color:white;background:var(--o);padding:.2rem .55rem;margin-left:auto}
.badge.g{background:var(--g)}

/* ── SECTIONS ── */
.sec{max-width:600px;margin:0 auto;padding:3rem 2rem;scroll-margin-top:62px;animation:up .45s ease}
.field-sec{background:#EDEAD2;border-top:1px solid #D8D4B8;border-bottom:1px solid #D8D4B8;
  padding:3rem 2rem;scroll-margin-top:62px}
.field-sec-inner{max-width:600px;margin:0 auto}

/* ── OPEN FIELD ── */
.of-hero{position:relative;overflow:hidden;background:var(--dark);padding:4rem 2rem;
  min-height:100vh;display:flex;flex-direction:column;justify-content:center}
.of-bg-text{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-12deg);
  font-family:var(--fn-h);font-size:clamp(6rem,22vw,14rem);font-weight:800;
  color:rgba(255,255,255,.025);white-space:nowrap;pointer-events:none;user-select:none;line-height:1}
.of-inner{max-width:560px;margin:0 auto;position:relative;z-index:1}
.of-ey{font-family:var(--fn-h);font-size:.6rem;font-weight:700;letter-spacing:.22em;
  text-transform:uppercase;color:rgba(232,81,26,.55);margin-bottom:1.5rem}
.of-h{font-family:var(--fn-h);font-size:clamp(1.8rem,6vw,2.8rem);font-weight:800;
  color:#F0EBE2;line-height:1.1;letter-spacing:-.01em;margin-bottom:1.5rem}
.of-ta{width:100%;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);
  color:#F0EBE2;font-family:var(--fn-b);font-size:1rem;padding:1.1rem;outline:none;
  resize:none;transition:border-color .25s;line-height:1.75;min-height:130px}
.of-ta:focus{border-color:rgba(232,81,26,.45)}
.of-ta::placeholder{color:rgba(240,235,226,.18)}
.of-hint{font-size:.84rem;color:rgba(240,235,226,.25);margin-top:.7rem;line-height:1.6;font-style:italic}

/* ── STRATEGY BLOCK ── */
.strat-block{display:flex;flex-direction:column;gap:.65rem;margin:1.4rem 0}
.strat-card{border:1px solid var(--bdr);padding:1.1rem 1.3rem;cursor:pointer;
  transition:all .25s;background:white;position:relative}
.strat-card.on{border-color:var(--o);background:var(--o-lt)}
.strat-card:hover{border-color:var(--o)}
.strat-icon{font-size:.9rem;color:var(--bdr);margin-right:.5rem;font-family:var(--fn-h)}
.strat-title{font-family:var(--fn-h);font-size:.95rem;font-weight:700;margin-bottom:.4rem}
.strat-text{font-size:.88rem;line-height:1.68;color:var(--mid)}

/* ── CONSIGNA ── */
.consigna{position:relative;margin:2rem 0;overflow:hidden}
.consigna-bg{position:absolute;inset:0;background:var(--dark);z-index:0}
.consigna-inner{position:relative;z-index:1;padding:1.8rem 1.6rem}
.consigna-label{font-family:var(--fn-h);font-size:.58rem;font-weight:700;letter-spacing:.22em;
  text-transform:uppercase;color:rgba(232,81,26,.55);margin-bottom:.9rem;display:block}
.consigna-text{font-family:var(--fn-h);font-size:1.05rem;font-weight:600;
  line-height:1.65;color:#F0EBE2}
.consigna-deco{position:absolute;top:-8px;right:14px;font-family:var(--fn-h);font-size:5rem;
  font-weight:800;color:rgba(232,81,26,.06);line-height:1;pointer-events:none;user-select:none}

/* ── INPUTS ── */
.field{width:100%;background:transparent;border:none;border-bottom:2px solid var(--bdr);
  color:var(--dark);font-family:var(--fn-b);font-size:1rem;padding:.72rem 0;outline:none;
  transition:border-color .2s;margin-top:1rem}
.field:focus{border-bottom-color:var(--o)}
.field::placeholder{color:var(--bdr)}
.ta{width:100%;background:var(--paper);border:1px solid var(--bdr);color:var(--dark);
  font-family:var(--fn-b);font-size:.96rem;padding:1rem;outline:none;resize:none;
  transition:border-color .2s;margin-top:1rem;line-height:1.72}
.ta:focus{border-color:var(--o)}
.ta::placeholder{color:var(--bdr)}
.ai{background:var(--paper);border-left:3px solid var(--g);padding:1.1rem 1.3rem;
  margin-top:1.3rem;font-size:.94rem;line-height:1.85;white-space:pre-wrap;animation:up .6s ease}

/* ── LOADER ── */
.dots{display:flex;gap:.4rem;padding:1.3rem 0}
.dot{width:7px;height:7px;background:var(--o);border-radius:50%;animation:pd 1.1s ease infinite}
.dot:nth-child(2){animation-delay:.18s}.dot:nth-child(3){animation-delay:.36s}
@keyframes pd{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}

/* ── SOUND CATALOG ── */
.scat{display:flex;flex-direction:column;gap:0;margin:1.4rem 0;border:1px solid var(--bdr)}
.scat-row{display:flex;align-items:stretch;border-bottom:1px solid var(--bdr);cursor:pointer;transition:all .2s}
.scat-row:last-child{border-bottom:none}
.scat-row.on{background:var(--o-lt)}
.scat-left{width:120px;min-width:120px;padding:.9rem 1rem;border-right:1px solid var(--bdr);display:flex;flex-direction:column;justify-content:center}
.scat-label{font-family:var(--fn-h);font-size:.92rem;font-weight:700;margin-bottom:.15rem}
.scat-desc{font-size:.7rem;color:var(--mid);line-height:1.4}
.scat-stripe{width:5px;min-width:5px;background:currentColor;opacity:.7}
.scat-words{flex:1;padding:.7rem 1rem;display:flex;flex-wrap:wrap;gap:.35rem;align-items:center}
.sw{font-family:var(--fn-h);font-size:.84rem;font-weight:600;padding:.2rem .5rem;
  background:var(--paper);border:1px solid var(--bdr);color:var(--mid);
  cursor:pointer;transition:all .2s;user-select:none}
.sw:hover,.sw.sel{background:var(--o);border-color:var(--o);color:white}

/* ── DRAGGABLE TILES ── */
.tiles-area{margin:1.4rem 0;display:flex;flex-direction:column;gap:1rem}
.tiles-row{display:flex;gap:.55rem;flex-wrap:wrap;align-items:center;min-height:70px;
  padding:.5rem;border:1.5px dashed var(--bdr);transition:border-color .2s}
.tiles-row.drag-over{border-color:var(--o);background:var(--o-lt)}
.dtile{width:58px;height:58px;background:linear-gradient(145deg,#F5E9C8,#DDD0A0);
  border-radius:3px;cursor:grab;position:relative;
  box-shadow:0 4px 0 #9A8840,inset 0 1px 0 rgba(255,255,255,.6);
  display:flex;align-items:center;justify-content:center;
  font-family:var(--fn-h);font-size:1.85rem;font-weight:800;color:#2A1A04;
  transition:transform .12s,box-shadow .12s,opacity .15s;user-select:none;touch-action:none}
.dtile:active{cursor:grabbing}
.dtile.dragging{opacity:.35;transform:scale(.9);box-shadow:0 1px 0 #9A8840}
.dtile.drag-target{transform:scale(1.1);box-shadow:0 8px 0 #9A8840,inset 0 1px 0 rgba(255,255,255,.6)}
.dtile small{position:absolute;bottom:3px;right:5px;font-size:.44rem;color:#6A5020;pointer-events:none}
.tiles-hint{font-size:.78rem;color:var(--mid);font-style:italic;margin-top:.2rem}
.bday{font-size:.86rem;color:var(--mid);font-style:italic;margin-top:.4rem}
.bday em{color:var(--o);font-style:normal;font-weight:600}
.wprev{font-family:var(--fn-h);font-size:1.45rem;font-weight:800;letter-spacing:.1em;margin:.5rem 0 .8rem}

/* ── SEP ── */
.sep{display:flex;align-items:center;gap:1rem;max-width:600px;margin:0 auto;padding:0 2rem}
.sep::before,.sep::after{content:'';flex:1;height:1px;background:var(--bdr)}

/* ── NAME SECTION (david carson) ── */
.name-sec{min-height:100vh;background:#110F0C;display:flex;flex-direction:column;
  align-items:center;justify-content:center;padding:5rem 1.5rem 4rem;
  scroll-margin-top:62px;position:relative;overflow:hidden}
.name-ey{font-family:var(--fn-h);font-size:.58rem;font-weight:700;letter-spacing:.22em;
  text-transform:uppercase;color:rgba(232,81,26,.38);margin-bottom:2.5rem;text-align:center}
.nfield-wrap{width:100%;max-width:420px;position:relative;z-index:10}
.nfield{width:100%;background:transparent;border:none;border-bottom:1px solid rgba(240,235,226,.1);
  color:rgba(240,235,226,.55);font-family:var(--fn-h);font-size:1rem;font-weight:600;padding:.8rem 0;
  outline:none;transition:border-color .3s;text-align:center;letter-spacing:.08em}
.nfield:focus{border-bottom-color:rgba(232,81,26,.4);color:rgba(240,235,226,.85)}
.nfield::placeholder{color:rgba(240,235,226,.1)}
.carson-stage{width:100%;min-height:42vw;max-height:380px;
  margin:1.5rem 0;overflow:hidden;display:flex;align-items:center;justify-content:center}
.name-ghost{font-family:var(--fn-h);font-size:.68rem;font-weight:600;letter-spacing:.18em;
  text-transform:uppercase;color:rgba(240,235,226,.06);text-align:center;padding:4rem 0}
.nsaved{display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center;margin-top:.9rem;z-index:10;position:relative}
.ns{font-family:var(--fn-h);font-size:.72rem;font-weight:600;padding:.22rem .6rem;
  background:transparent;border:1px solid rgba(240,235,226,.1);color:rgba(240,235,226,.28);
  cursor:pointer;transition:all .2s}
.ns.on,.ns:hover{border-color:rgba(232,81,26,.55);color:rgba(232,81,26,.7)}
.ndo-row{display:flex;gap:.7rem;justify-content:center;margin-top:1.3rem;flex-wrap:wrap;z-index:10;position:relative}
.ndo{background:transparent;border:1px solid rgba(240,235,226,.12);color:rgba(240,235,226,.35);
  font-family:var(--fn-h);font-size:.76rem;font-weight:600;padding:.52rem 1.25rem;cursor:pointer;
  letter-spacing:.07em;transition:all .2s}
.ndo:hover{border-color:rgba(240,235,226,.35);color:rgba(240,235,226,.7)}
.ndo.hi{background:var(--o);border-color:var(--o);color:white}.ndo.hi:hover{background:#C44010}
`;

// ── HELPERS ───────────────────────────────────────────────────────────────────
const scrollTo = (id) => setTimeout(() =>
  document.getElementById(id)?.scrollIntoView({ behavior:"smooth", block:"start" }), 120);

const api = async (prompt) => {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:600,
      messages:[{ role:"user", content:prompt }] })
  });
  return (await r.json()).content?.[0]?.text || "";
};

// ── SVG COMECOCO ──────────────────────────────────────────────────────────────
function CC({ size=44, cls="" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className={cls} aria-hidden>
      <polygon points="40,40 4,4 40,4"    fill="#E8511A" opacity=".92"/>
      <polygon points="40,40 4,4 4,40"    fill="#C44010" opacity=".85"/>
      <polygon points="40,40 76,4 40,4"   fill="#2A6B42" opacity=".92"/>
      <polygon points="40,40 76,4 76,40"  fill="#1E5232" opacity=".85"/>
      <polygon points="40,40 76,76 40,76" fill="#E8511A" opacity=".92"/>
      <polygon points="40,40 76,76 76,40" fill="#C44010" opacity=".85"/>
      <polygon points="40,40 4,76 40,76"  fill="#2A6B42" opacity=".92"/>
      <polygon points="40,40 4,76 4,40"   fill="#1E5232" opacity=".85"/>
      <line x1="40" y1="4" x2="40" y2="76" stroke="white" strokeWidth=".9" opacity=".35"/>
      <line x1="4" y1="40" x2="76" y2="40" stroke="white" strokeWidth=".9" opacity=".35"/>
      <line x1="4" y1="4" x2="76" y2="76" stroke="white" strokeWidth=".6" opacity=".2"/>
      <line x1="76" y1="4" x2="4" y2="76" stroke="white" strokeWidth=".6" opacity=".2"/>
      <circle cx="40" cy="40" r="4" fill="white" opacity=".55"/>
    </svg>
  );
}

function NomeLogo({ nav }) {
  return (
    <div className="nome-logo" style={nav ? {} : { marginBottom:"2rem" }}>
      <CC size={nav ? 26 : 42} cls="cc-wrap"/>
      <span className="nome-text">{"nome".split("").map((c,i) => <span key={i}>{c}</span>)}</span>
    </div>
  );
}

function Dots() { return <div className="dots"><div className="dot"/><div className="dot"/><div className="dot"/></div>; }
function Sep() { return <div className="sep"><CC size={15}/></div>; }
function Consigna({ label, text, deco }) {
  return (
    <div className="consigna">
      <div className="consigna-bg"/>
      <div className="consigna-deco">{deco}</div>
      <div className="consigna-inner">
        <span className="consigna-label">{label}</span>
        <p className="consigna-text">{text}</p>
      </div>
    </div>
  );
}

// ── DAVID CARSON NAME SVG ─────────────────────────────────────────────────────
function CarsonName({ name, seed }) {
  const letters = useMemo(() => {
    if (!name?.trim()) return [];
    const chars = name.trim().toUpperCase().split("");
    let s = (seed + 1) * 9301 + 49297;
    const sr = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const total = chars.length;
    const base = Math.max(30, Math.min(92, 300 / total));
    return chars.map(ch => ({
      ch, fs: base * (.68 + sr() * .82), rot: (sr()-.5)*46, dy: (sr()-.5)*base*.75,
      fw: [400,600,700,800][Math.floor(sr()*4)], op: .22 + sr()*.78,
      skew: (sr()-.5)*20, flip: sr()>.88 ? -1 : 1,
      fill: sr()>.82 ? "#E8511A" : sr()>.6 ? "rgba(240,235,226,.14)" : "rgba(240,235,226,.74)"
    }));
  }, [name, seed]);

  if (!letters.length) return null;
  const totalW = letters.reduce((a,l) => a + l.fs*.7, 0);
  const maxH = Math.max(...letters.map(l => l.fs*1.4 + Math.abs(l.dy)));
  const vw = Math.max(totalW + 80, 300), vh = Math.max(maxH + 60, 140);
  let x = (vw - totalW) / 2 + 10;
  const px = letters.map(l => { const p = x; x += l.fs*.7; return p; });

  return (
    <svg key={`${name}-${seed}`} width="100%" viewBox={`0 0 ${vw} ${vh}`}
      style={{ display:"block", animation:"emerge 1.2s ease both", overflow:"visible" }}>
      <defs>
        <style>{`@keyframes emerge{0%{opacity:0;filter:blur(28px)}45%{filter:blur(6px);opacity:.5}100%{filter:blur(0);opacity:1}}`}</style>
        <filter id="cf" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="turbulence" baseFrequency=".038 .028" numOctaves="3" seed={seed+3} result="t"/>
          <feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      {letters.map((l,i) => (
        <text key={`bg${i}`} x={px[i]+l.fs*.3} y={vh/2+l.dy*1.7} fontFamily="Syne,sans-serif"
          fontWeight={l.fw} fontSize={l.fs*1.5} fill="rgba(232,81,26,.035)"
          transform={`rotate(${l.rot+14},${px[i]},${vh/2})`} style={{userSelect:"none"}}>{l.ch}</text>
      ))}
      <g filter="url(#cf)">
        {letters.map((l,i) => (
          <text key={i} x={px[i]} y={vh/2+l.dy} fontFamily="Syne,sans-serif"
            fontWeight={l.fw} fontSize={l.fs} fill={l.fill} opacity={l.op}
            transform={`rotate(${l.rot},${px[i]+l.fs*.3},${vh/2+l.dy}) skewX(${l.skew}) scale(${l.flip},1)`}
            style={{userSelect:"none"}}>{l.ch}</text>
        ))}
      </g>
    </svg>
  );
}

// ── NAME SECTION ──────────────────────────────────────────────────────────────
function NameSection({ id, onRestart }) {
  const [inp, setInp] = useState(""), [disp, setDisp] = useState(""), [seed, setSeed] = useState(1);
  const [saved, setSaved] = useState([]), [active, setActive] = useState("");
  const handle = (v) => { setInp(v); if (v.trim()) setDisp(v.trim()); else setDisp(""); };
  const save = () => { if (!disp || saved.includes(disp)) return; setSaved(p=>[...p,disp]); setActive(disp); };
  const pick = (n) => { setDisp(n); setInp(n); setSeed(s=>s+1); setActive(n); };
  return (
    <div id={id} className="name-sec">
      <p className="name-ey">Un nombre que se asoma</p>
      <div className="nfield-wrap">
        <input className="nfield" placeholder="escribí un nombre, aunque sea provisorio..."
          value={inp} onChange={e=>handle(e.target.value)}/>
      </div>
      <div className="carson-stage">
        {disp ? <CarsonName name={disp} seed={seed}/> : <p className="name-ghost">esperando...</p>}
      </div>
      {disp && <>
        <div className="ndo-row">
          <button className="ndo" onClick={()=>setSeed(s=>s+1)}>Otra lectura</button>
          <button className="ndo" onClick={save}>Guardar</button>
          <button className="ndo" onClick={()=>{setInp("");setDisp("");}}>Borrar</button>
        </div>
        {saved.length > 0 && <div className="nsaved">
          {saved.map(n=><span key={n} className={`ns ${active===n?"on":""}`} onClick={()=>pick(n)}>{n}</span>)}
        </div>}
      </>}
      <div className="ndo-row" style={{marginTop:"3rem"}}>
        <button className="ndo hi" onClick={onRestart}>Explorar otro camino</button>
      </div>
    </div>
  );
}

// ── OPEN FIELD SECTION (shared, always first) ─────────────────────────────────
function OpenFieldHero({ value, onChange, onNext }) {
  return (
    <div className="of-hero">
      <div className="of-bg-text">NOMBRE</div>
      <div className="of-inner">
        <p className="of-ey">Antes de arrancar</p>
        <h2 className="of-h">¿Querés contarme<br/>un poco más sobre el<br/>nombre que buscás?</h2>
        <textarea className="of-ta" rows={5}
          placeholder="¿Es un proyecto, una marca, algo tuyo? ¿Tiene historia o está naciendo ahora? Escribí lo que se te venga, sin orden..."
          value={value} onChange={e=>onChange(e.target.value)}/>
        <p className="of-hint">Podés escribir mucho o poco. Este texto va a acompañar el recorrido que elijas.</p>
        <button className="btn" style={{marginTop:"1.6rem"}} onClick={onNext}>
          {value.trim() ? "Con esto seguimos →" : "Seguir sin escribir →"}
        </button>
      </div>
    </div>
  );
}

// ── DRAGGABLE TILES ───────────────────────────────────────────────────────────
function DraggableTiles({ tiles, setTiles }) {
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);

  const handleDragStart = useCallback((e, i) => {
    setDragIdx(i);
    e.dataTransfer.effectAllowed = "move";
  }, []);
  const handleDragOver = useCallback((e, i) => {
    e.preventDefault(); e.dataTransfer.dropEffect = "move";
    setOverIdx(i);
  }, []);
  const handleDrop = useCallback((e, i) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === i) { setDragIdx(null); setOverIdx(null); return; }
    setTiles(prev => {
      const n = [...prev]; [n[dragIdx], n[i]] = [n[i], n[dragIdx]]; return n;
    });
    setDragIdx(null); setOverIdx(null);
  }, [dragIdx, setTiles]);
  const handleDragEnd = useCallback(() => { setDragIdx(null); setOverIdx(null); }, []);

  // tap-to-change on mobile
  const handleClick = useCallback((i) => {
    setTiles(prev => { const n=[...prev]; let l; do{l=rand()}while(l===n[i]); n[i]=l; return n; });
  }, [setTiles]);

  return (
    <div>
      <div className={`tiles-row ${overIdx !== null ? "drag-over" : ""}`}
        onDragOver={e=>{e.preventDefault();setOverIdx(-1)}}
        onDrop={e=>{e.preventDefault()}}>
        {tiles.map((l,i) => (
          <div key={i}
            className={`dtile ${dragIdx===i?"dragging":""} ${overIdx===i&&dragIdx!==i?"drag-target":""}`}
            draggable
            onDragStart={e=>handleDragStart(e,i)}
            onDragOver={e=>handleDragOver(e,i)}
            onDrop={e=>handleDrop(e,i)}
            onDragEnd={handleDragEnd}
            onClick={()=>handleClick(i)}>
            {l}<small>·</small>
          </div>
        ))}
      </div>
      <p className="tiles-hint">Arrastrá para reordenar · Tocá para cambiar la letra</p>
    </div>
  );
}

// ── FILOSÓFICO ────────────────────────────────────────────────────────────────
function FiloPage({ onBack, openText }) {
  const [step, setStep] = useState(1);
  const [selStrat, setSelStrat] = useState(null);
  const [inp, setInp] = useState(""), [res, setRes] = useState(""), [load, setLoad] = useState(false);
  const adv = (s, id) => { setStep(s); scrollTo(id); };

  const call = async () => {
    if (!inp.trim() && selStrat === null) return;
    setLoad(true);
    const stratName = selStrat !== null ? FILO_STRATEGIES[selStrat].title : "";
    const ctx = openText?.trim() ? `La persona compartió sobre el nombre que busca: "${openText}". ` : "";
    try { setRes(await api(
      `Acompañás a alguien en una búsqueda de nombre, en el camino filosófico-etimológico. ${ctx}La estrategia elegida es "${stratName}". Lo que escribió es: "${inp}"\n\nRespondé en español. Sin opiniones ni evaluaciones. Sin adjetivos sobre lo que compartió. Solo descripción, información, preguntas. Máximo 3 párrafos:\n1. Describí qué implica lo que nombró desde una perspectiva lingüística o antropológica, sin evaluar.\n2. Ofrecé 3 o 4 palabras en lenguas distintas que nombren eso o algo cercano. Priorizá lenguas originarias latinoamericanas (quechua, náhuatl, guaraní, mapudungún, aymara). Para cada una: lengua, palabra, glosa en español. Aclarás al final que esta sección está siendo construida y son una primera exploración.\n3. Una o dos preguntas abiertas sin respuesta.`
    )); } catch { setRes("Algo no funcionó."); }
    setLoad(false);
  };

  return (
    <div className="onepage">
      <nav className="snav">
        <button className="snav-back" onClick={onBack}>←</button>
        <NomeLogo nav/>
        <span className="badge">filosófico</span>
      </nav>

      <div className="sec">
        <div className="ey">Camino filosófico</div>
        <h2 className="h2" style={{color:"var(--dark)"}}>Nombrar es<br/><span style={{color:"var(--o)"}}>un acto antiguo.</span></h2>
        <div className="div"/>
        <p className="body">Los pueblos siempre nombraron distinto. En quechua, el sufijo -y convierte raíces en verbos —el nombre y la acción son casi lo mismo. En náhuatl, una sola palabra puede funcionar como sujeto, verbo y objeto. En las lenguas semíticas antiguas, conocer el nombre verdadero de algo era tener cierto poder sobre ello.</p>
        <p className="body" style={{marginTop:".8rem"}}>En la tradición andina, el suti —el nombre— podía cambiar a lo largo de la vida según lo que hacías y con quién te vinculabas. Entre los !Kung del Kalahari, los nombres se heredan, llevan algo de quien los usó antes.</p>

        <Consigna label="Antes de elegir una estrategia"
          text="¿Hay algo de lo que acabás de leer que resuene? No hace falta que sea una respuesta. Puede ser una pregunta, una incomodidad, algo que no esperabas encontrar."
          deco="○" />

        <div className="ey" style={{marginTop:"1.6rem"}}>Elegí una estrategia</div>
        <div className="strat-block">
          {FILO_STRATEGIES.map((s,i) => (
            <div key={i} className={`strat-card ${selStrat===i?"on":""}`} onClick={()=>setSelStrat(selStrat===i?null:i)}>
              <div className="strat-title"><span className="strat-icon">{s.icon}</span>{s.title}</div>
              <p className="strat-text">{s.text}</p>
            </div>
          ))}
        </div>

        {selStrat !== null && <>
          <input className="field"
            placeholder={selStrat===0?"una acción que hacés sin que nadie te lo pida...":selStrat===1?"el nombre de una persona, o algo que te quedó de ella...":selStrat===2?"el nombre que te resulta significativo...":"lo que querés que alguien sienta o piense..."}
            value={inp} onChange={e=>setInp(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&!res&&call()}/>
          {!load && !res && <button className="btn" style={{marginTop:"1.2rem"}} onClick={call}>Explorar →</button>}
          {load && <Dots/>}
          {res && <>
            <div className="ai">{res}</div>
            {step===1 && <button className="btn" style={{marginTop:"1.2rem"}} onClick={()=>adv(2,"f-name")}>Seguir →</button>}
          </>}
        </>}
      </div>

      {step >= 2 && <NameSection id="f-name" onRestart={onBack}/>}
    </div>
  );
}

// ── LÚDICO ────────────────────────────────────────────────────────────────────
function LudicoPage({ onBack, openText }) {
  const [step, setStep] = useState(1);
  const [tiles, setTiles] = useState(() => Array.from({length:7}, rand));
  const [saved, setSaved] = useState([]);
  const adv = (s,id) => { setStep(s); scrollTo(id); };
  const word = tiles.join("").toLowerCase();
  const ctx = openText?.trim() ? ` Sobre el nombre que busca compartió: "${openText}".` : "";
  const savedCtx = saved.length ? ` Guardó palabras como: ${saved.join(", ")}.` : "";

  return (
    <div className="onepage">
      <nav className="snav">
        <button className="snav-back" onClick={onBack}>←</button>
        <NomeLogo nav/>
        <span className="badge">lúdico</span>
      </nav>

      <div className="sec">
        <div className="ey">Camino lúdico</div>
        <h2 className="h2">Un buen nombre<br/><span style={{color:"var(--o)"}}>suena bien</span><br/>en una canción.</h2>
        <div className="div"/>
        <p className="body">La sonoridad hace cosas que el significado no puede. Una palabra puede ser completamente inventada y aun así generar confianza, o ternura, o distancia. Eso no depende de lo que significa: depende de cómo suena, qué vocales tiene, cuántas sílabas, si empieza fuerte o suave.</p>
        <p className="body" style={{marginTop:".8rem"}}>El Feliz Cumpleaños es una prueba interesante. Es una melodía que todos sabemos de memoria, que usamos en un contexto específico de afecto colectivo, y que favorece ciertas combinaciones de sílabas sobre otras. Un nombre que suena bien ahí ya pasó algo.</p>

        <Consigna label="Cómo jugar"
          text="Las fichas se pueden arrastrar para cambiar de lugar. También podés tocarlas para cambiar la letra. Cuando tengas algo que te llame la atención, decilo en voz alta. ¿Cómo se siente en la boca? Luego cantalo en el Feliz Cumpleaños. ¿Encaja o tropieza?"
          deco="♪"/>

        <div className="tiles-area">
          <DraggableTiles tiles={tiles} setTiles={setTiles}/>
        </div>

        <p className="wprev">{word}</p>
        <p className="bday">♪ Feliz cumpleaños, querido/a <em>{word}</em> ♪</p>

        <div className="row" style={{marginTop:"1.2rem"}}>
          <button className="btn-o" onClick={()=>setTiles(Array.from({length:7},rand))}>Mezclar todo</button>
          <button className="btn-o" onClick={()=>{if(!saved.includes(word))setSaved(p=>[...p,word]);}}>Guardar este</button>
        </div>

        {saved.length > 0 && <div style={{marginTop:".8rem",display:"flex",gap:".4rem",flexWrap:"wrap"}}>
          {saved.map(s=><span key={s} style={{fontFamily:"var(--fn-h)",fontSize:".8rem",fontWeight:600,padding:".2rem .6rem",background:"var(--paper)",border:"1px solid var(--bdr)",color:"var(--mid)"}}>{s}</span>)}
        </div>}

        {step===1 && <button className="btn" style={{marginTop:"1.6rem"}} onClick={()=>adv(2,"l-name")}>Seguir →</button>}
      </div>

      {step >= 2 && <NameSection id="l-name" onRestart={onBack}/>}
    </div>
  );
}

// ── SENSORIAL ─────────────────────────────────────────────────────────────────
function SensorialPage({ onBack, openText }) {
  const [step, setStep] = useState(1);
  const [selCat, setSelCat] = useState(null);
  const [selWords, setSelWords] = useState([]);
  const adv = (s,id) => { setStep(s); scrollTo(id); };

  const toggleWord = (w) => setSelWords(p => p.includes(w) ? p.filter(x=>x!==w) : [...p,w]);
  const ctx = openText?.trim() ? ` Sobre el nombre que busca compartió: "${openText}".` : "";

  return (
    <div className="onepage">
      <nav className="snav">
        <button className="snav-back" onClick={onBack}>←</button>
        <NomeLogo nav/>
        <span className="badge g">sensorial</span>
      </nav>

      <div className="sec">
        <div className="ey">Camino sensorial</div>
        <h2 className="h2">Los nombres<br/><span style={{color:"var(--o)"}}>tienen sabor.</span></h2>
        <div className="div"/>
        <p className="body">Antes de saber qué significa una palabra, ya producimos algo con ella. El lingüista Roman Jakobson estudió cómo ciertos sonidos se asocian de forma consistente con ciertas cualidades en distintas lenguas. Entre la <em>i</em> y la <em>e</em> —agudas, livianas— y la <em>o</em> y la <em>u</em> —redondas, graves— hay algo que no es del todo arbitrario. Esto se llama simbolismo fonético.</p>
        <p className="body" style={{marginTop:".8rem"}}>Los nombres que perduran suelen tener coherencia entre cómo suenan y qué hacen. El catálogo de abajo organiza palabras por textura sonora. No son definiciones: son puntos de entrada.</p>

        <Consigna label="Antes de explorar"
          text="Decí en voz alta las seis categorías —abiertos, agudos, sibilantes, percusivos, nasales, fluidos. ¿Cuál resuena más en el cuerpo, antes de pensar? Esa puede ser la puerta de entrada."
          deco="◌"/>

        <div className="ey" style={{marginTop:"1.4rem"}}>Catálogo de sonidos</div>
        <div className="scat">
          {SOUND_CATALOG.map((cat,i) => (
            <div key={i}>
              <div className={`scat-row ${selCat===i?"on":""}`} onClick={()=>setSelCat(selCat===i?null:i)}>
                <div className="scat-stripe" style={{color:cat.color}}/>
                <div className="scat-left">
                  <div className="scat-label" style={{color:cat.color}}>{cat.label}</div>
                  <div className="scat-desc">{cat.desc}</div>
                </div>
                <div className="scat-words">
                  {cat.words.slice(0,6).map(w=>(
                    <span key={w} className={`sw ${selWords.includes(w)?"sel":""}`}
                      onClick={e=>{e.stopPropagation();toggleWord(w);}}>{w}</span>
                  ))}
                </div>
              </div>
              {selCat===i && (
                <div style={{padding:".6rem 1rem .8rem 1.6rem",background:"var(--o-lt)",borderBottom:"1px solid var(--bdr)",display:"flex",flexWrap:"wrap",gap:".35rem"}}>
                  {cat.words.map(w=>(
                    <span key={w} className={`sw ${selWords.includes(w)?"sel":""}`}
                      onClick={()=>toggleWord(w)}>{w}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {selWords.length > 0 && (
          <div style={{marginTop:"1rem",padding:"1rem",background:"var(--paper)",border:"1px solid var(--bdr)"}}>
            <p style={{fontFamily:"var(--fn-h)",fontSize:".6rem",fontWeight:700,letterSpacing:".18em",textTransform:"uppercase",color:"var(--g)",marginBottom:".6rem"}}>Palabras seleccionadas</p>
            <div style={{display:"flex",flexWrap:"wrap",gap:".4rem"}}>
              {selWords.map(w=><span key={w} className="sw sel" onClick={()=>toggleWord(w)}>{w}</span>)}
            </div>
          </div>
        )}

        {step===1 && <button className="btn" style={{marginTop:"1.6rem"}} onClick={()=>adv(2,"s-name")}>Seguir →</button>}
      </div>

      {step >= 2 && <NameSection id="s-name" onRestart={onBack}/>}
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("intro");
  const [openText, setOpenText] = useState("");

  useEffect(() => {
    const s = document.createElement("style"); s.id = "nm-css"; s.textContent = CSS;
    document.head.appendChild(s); return () => s.remove();
  }, []);

  const goChoice = () => setScreen("choice");

  if (screen === "filo")      return <FiloPage onBack={() => setScreen("choice")} openText={openText}/>;
  if (screen === "ludico")    return <LudicoPage onBack={() => setScreen("choice")} openText={openText}/>;
  if (screen === "sensorial") return <SensorialPage onBack={() => setScreen("choice")} openText={openText}/>;

  if (screen === "open") return (
    <div style={{background:"var(--dark)",minHeight:"100vh"}}>
      <OpenFieldHero value={openText} onChange={setOpenText} onNext={goChoice}/>
    </div>
  );

  if (screen === "choice") return (
    <div style={{background:"var(--bg)",minHeight:"100vh",fontFamily:"var(--fn-b)"}}>
      <div className="screen">
        <NomeLogo/>
        <div className="ey">El recorrido</div>
        <h2 className="h2" style={{color:"var(--dark)"}}>¿Por dónde<br/><span style={{color:"var(--o)"}}>arrancamos?</span></h2>
        <div className="div"/>
        {openText.trim() && (
          <div style={{background:"var(--paper)",borderLeft:"3px solid var(--g)",padding:".8rem 1rem",marginBottom:"1.2rem",fontSize:".86rem",color:"var(--mid)",lineHeight:1.65,maxWidth:480}}>
            <span style={{fontFamily:"var(--fn-h)",fontSize:".55rem",fontWeight:700,letterSpacing:".18em",textTransform:"uppercase",color:"var(--g)",display:"block",marginBottom:".35rem"}}>Lo que compartiste</span>
            {openText.length > 160 ? openText.slice(0,160)+"…" : openText}
          </div>
        )}
        <div className="cards">
          {[
            { id:"filo",      t:"Filosófico", d:"Historia, idiomas y preguntas viejas sobre el acto de nombrar", gl:"○" },
            { id:"ludico",    t:"Lúdico",     d:"Sonidos, letras y combinaciones que suenan bien en una canción", gl:"♪" },
            { id:"sensorial", t:"Sensorial",  d:"Textura sonora: un catálogo de palabras para explorar por sabor y forma", gl:"◌" },
          ].map(c => (
            <button key={c.id} className="card" onClick={()=>setScreen(c.id)}>
              <div className="card-glyph">{c.gl}</div>
              <div className="card-t">{c.t}</div>
              <div className="card-d">{c.d}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // INTRO
  return (
    <div style={{background:"var(--bg)",minHeight:"100vh",fontFamily:"var(--fn-b)"}}>
      <div className="screen">
        <NomeLogo/>
        <div className="ey">Una invitación</div>
        <h1 className="h1">Un recorrido<br/>para encontrar<br/>tu nombre.</h1>
        <div className="div"/>
        <p className="body">No es una fórmula ni un generador. Es un camino corto para hacer preguntas que no siempre nos hacemos.</p>
        <button className="btn" style={{marginTop:"2rem"}} onClick={()=>setScreen("open")}>Empezar</button>
      </div>
    </div>
  );
}
