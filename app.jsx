/* =========================================================================
   見えていた敗北 — 読み物版
   1タップで進む、アニメーション主体の語り。所要 5〜7分。
   React / ReactDOM は story.html の UMD で読み込む
   ========================================================================= */
const { useState, useMemo, useEffect, useRef } = React;

/* ---------- パレット ---------- */
const P41 = {
  bg: "#C9BFA3", paper: "#DED5BC", paper2: "#D3C9AE",
  ink: "#222C4A", ink2: "#4E5878", ink3: "#7A8098",
  rule: "#A2957A", red: "#9E2B25",
};
const P26 = {
  bg: "#070A12", panel: "#0E1422", panel2: "#141C2E", line: "#1F2B45",
  text: "#C9D4E8", dim: "#66779A", cyan: "#38D6E0", red: "#E24B3F", amber: "#E8A33D",
};

const KEYFRAMES = `
@keyframes s-rise  { from { transform: translateY(16px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
@keyframes s-fade  { from { opacity: 0 } to { opacity: 1 } }
@keyframes s-stamp { 0% { transform: scale(2.6) rotate(-26deg); opacity: 0 }
                     55% { transform: scale(.92) rotate(-11deg); opacity: 1 }
                     100% { transform: scale(1) rotate(-12deg); opacity: 1 } }
@keyframes s-nudge { 0%,100% { transform: translateY(0); opacity: .55 } 50% { transform: translateY(4px); opacity: 1 } }
@keyframes s-draw  { to { stroke-dashoffset: 0 } }
@keyframes s-pulse { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
@keyframes s-wipe  { from { width: 0 } to { width: 46px } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important; animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;

/* ---------- 史実データ（本編と同じエンジンの結果） ---------- */
const LEDGER = [
  ["1941Q4", 618, 722, -12.4], ["1942Q1", 600, 619, -17.9], ["1942Q2", 582, 556, -17.2],
  ["1942Q3", 566, 520, -16.5], ["1942Q4", 550, 482, -15.8], ["1943Q1", 527, 440, -22.9],
  ["1943Q2", 506, 396, -21.1], ["1943Q3", 487, 348, -19.5], ["1943Q4", 469, 298, -18.0],
  ["1944Q1", 414, 240, -55.2], ["1944Q2", 365, 175, -48.7], ["1944Q3", 322, 104, -42.9],
  ["1944Q4", 282, 27, -39.9], ["1945Q1", 225, -59, -56.9],
];

/* ---------- 汎用フック ---------- */
function useTick(ms, max) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (t >= max) return;
    const id = setTimeout(() => setT(t + 1), ms);
    return () => clearTimeout(id);
  }, [t, ms, max]);
  return t;
}

/* =========================================================================
   画面の外枠 — 進捗・本文・タップ送り
   ========================================================================= */



/* =========================================================================
   序章の図
   ========================================================================= */

function OilSource() {
  const t = useTick(700, 3);
  const BARS = [["アメリカから", 78, P41.red], ["蘭印・その他から", 15, P41.ink2], ["国産・人造石油", 7, P41.ink3]];
  return (
    <div className="mb-8">
      <div style={{ color: P41.ink3, fontSize: 10, letterSpacing: "0.25em" }} className="mb-4">
        戦前の日本が使っていた石油の出どころ
      </div>
      <div className="space-y-3">
        {BARS.slice(0, t).map(([l, w, c]) => (
          <div key={l} style={{ animation: "s-rise 520ms both" }}>
            <div className="flex justify-between mb-1">
              <span style={{ color: P41.ink, fontSize: 12, fontFamily: "serif" }}>{l}</span>
              <span style={{ color: c, fontSize: 12, fontFamily: "ui-monospace, monospace" }}>約{w}％</span>
            </div>
            <div style={{ height: 12, background: P41.paper2 }}>
              <div style={{ width: `${w}%`, height: "100%", background: c, transition: "width 800ms cubic-bezier(.2,.9,.2,1)" }} />
            </div>
          </div>
        ))}
      </div>
      {t >= 3 && (
        <div className="mt-5 px-4 py-3" style={{ border: `2px solid ${P41.red}`, animation: "s-rise 620ms both" }}>
          <div style={{ color: P41.red, fontSize: 14, fontFamily: "serif", lineHeight: 1.9 }}>
            一九四一年八月、この八割が絶たれた
          </div>
        </div>
      )}
    </div>
  );
}

function Reserve() {
  const t = useTick(900, 2);
  return (
    <div className="mb-8">
      <div style={{ color: P41.ink3, fontSize: 10, letterSpacing: "0.25em" }} className="mb-3">
        手もとに残っていたもの
      </div>
      <div className="px-5 py-6 text-center" style={{ background: P41.paper, border: `1px solid ${P41.rule}` }}>
        <div style={{ color: P41.ink, fontFamily: "ui-monospace, monospace", fontSize: 42, lineHeight: 1.2 }}>
          840
        </div>
        <div style={{ color: P41.ink2, fontSize: 12, fontFamily: "serif" }}>万キロリットル</div>
        <div className="mt-4 pt-4" style={{ borderTop: `1px dashed ${P41.rule}` }}>
          <div style={{ color: t >= 2 ? P41.red : P41.ink3, fontSize: 14, fontFamily: "serif", lineHeight: 2 }}>
            {t >= 2 ? "戦端をひらけば、これより早く尽きる" : "平時の消費で、およそ二年ぶん"}
          </div>
        </div>
      </div>
    </div>
  );
}

function Institute() {
  const t = useTick(600, 4);
  const ROWS = [
    ["設置", "一九四一年四月　内閣総理大臣の直轄"],
    ["所員", "三十五名　平均年齢は三十三歳"],
    ["出身", "各省庁・陸海軍・日本銀行・新聞社・鉄道・銀行"],
    ["課題", "模擬内閣を組み、国策を最後まで演習すること"],
  ];
  return (
    <div className="mb-8" style={{ background: P41.paper, border: `1px solid ${P41.rule}` }}>
      {ROWS.slice(0, t).map(([k, v], i) => (
        <div key={k} className="px-4 py-3 flex gap-4" style={{
          borderTop: i ? `1px solid ${P41.rule}` : "none", animation: "s-rise 480ms both",
        }}>
          <span className="shrink-0" style={{ color: P41.ink3, fontSize: 11, width: 34, fontFamily: "serif" }}>{k}</span>
          <span style={{ color: P41.ink, fontSize: 13, lineHeight: 1.9, fontFamily: "serif" }}>{v}</span>
        </div>
      ))}
    </div>
  );
}


const PROLOGUE = [
  {
    era: 1941, label: "序の一", title: "一九四一年八月",
    visual: "oil",
    body: [
      "日本が用いる石油は、その八割ほどをアメリカからの輸入に頼っていた。軍艦を進めるのも、飛行機を飛ばすのも、工場の旋盤を回すのも、もとをたどればすべてそこへ行き着く。",
      "同年七月、日本軍が仏領インドシナの南部へ進駐する。アメリカは在米資産を凍結し、八月には対日石油輸出を事実上停止した。",
      "供給の八割が、ひと月のうちに絶たれたことになる。",
    ],
  },
  {
    era: 1941, label: "序の二", title: "備蓄",
    visual: "reserve",
    body: [
      "国内に蓄えられていた石油は、およそ八百四十万キロリットルであった。平時の消費であれば二年ほどはもつ。戦端をひらけば、消費は跳ね上がる。",
      "動かずにいれば備蓄は減りつづけ、やがて軍艦も飛行機も止まる。南方の油田を得ようとすれば、アメリカとの戦争になる。どちらへ進んでも、先はふさがっていた。",
      "この年の日本において、勝敗を分けるのは作戦の巧拙よりも前に、蓄えの残高であった。",
    ],
  },
  {
    era: 1941, label: "序の三", title: "総力戦",
    body: [
      "軍隊だけが戦う時代は、すでに終わっていた。第一次世界大戦が示したのは、工場と鉄道と船舶と、そこで働く人間のすべてを注ぎ込んだ側が最後に残る、という事実である。これを総力戦と呼ぶ。",
      "総力戦においては、前線の勇敢さよりも先に、後方の帳尻が効いてくる。鉄は足りるか。船は残るか。石油は届くか。",
      "裏を返せば、戦争を始めてよいか否かは、ある程度まで算術で判定できるということでもあった。",
    ],
  },
  {
    era: 1941, label: "序の四", title: "総力戦研究所",
    visual: "institute",
    body: [
      "その算術を実地にやらせるため、一九四一年四月、内閣総理大臣の直轄で一つの機関が置かれた。総力戦研究所という。",
      "集められたのは、各省庁と陸海軍、日本銀行、新聞社、鉄道会社などから借り出された三十五名。多くは三十代であり、いずれも現場の実務を任される年代であった。",
      "与えられた課題は、講義を聴くことではない。みずから模擬の内閣を組織し、各省の実データを用いて、国策を最後まで走らせてみることであった。",
      "これから記すのは、そこに机を与えられた一人の話である。",
    ],
    cta: "封筒を受け取る",
  },
];

/* =========================================================================
   章の器 — 明朝の散文と、余白
   ========================================================================= */

function Chapter({ ch, index, total, onNext, onBack, ready = true, cta, children }) {
  const dark = ch.era !== 1941;
  const bg = dark ? P26.bg : P41.bg;
  const fg = dark ? P26.text : P41.ink;
  const sub = dark ? P26.dim : P41.ink3;
  const acc = dark ? P26.cyan : P41.ink;
  const rule = dark ? P26.line : P41.rule;

  return (
    <div
      onClick={() => ready && onNext && onNext()}
      className="flex flex-col"
      style={{
        minHeight: "100svh", background: bg,
        transition: "background-color 1000ms cubic-bezier(.4,0,.2,1)",
        cursor: ready ? "pointer" : "default",
      }}>

      <div style={{ flexShrink: 0 }}>
        <div className="px-5 pt-4 flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 2, background: i <= index ? acc : rule,
              opacity: i <= index ? 0.8 : 0.35,
              transition: "background-color 500ms ease, opacity 500ms ease",
            }} />
          ))}
        </div>
        <div className="px-5 pt-3 flex items-center justify-between">
          {onBack ? (
            <button onClick={(e) => { e.stopPropagation(); onBack(); }}
              className="flex items-center gap-2 py-1"
              style={{ color: sub, fontSize: 11, letterSpacing: "0.2em" }}>
              ◂ もどる
            </button>
          ) : <span />}
          <span style={{ color: sub, fontSize: 10, letterSpacing: "0.2em" }}>
            {index + 1} / {total}
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-7 py-10">
        <div className="w-full" style={{ maxWidth: 470 }}>

          {ch.title && (
            <div className="mb-8" style={{ animation: "s-rise 700ms both" }}>
              <div style={{ color: sub, fontSize: 12, letterSpacing: "0.5em", fontFamily: "serif" }}>
                {ch.label || KANJI[ch.n]}
              </div>
              <h2 className="mt-2" style={{
                color: fg, fontSize: 27, lineHeight: 1.5, letterSpacing: "0.12em",
                fontFamily: dark ? "inherit" : "serif", fontWeight: 400,
              }}>
                {ch.title}
              </h2>
              <div className="mt-4" style={{
                height: 1, background: rule, width: 46,
                animation: "s-wipe 900ms 300ms cubic-bezier(.2,.9,.2,1) both",
              }} />
            </div>
          )}

          {!ch.bodyFirst && children}

          {ch.body && ch.body.map((t, i) => (
            <p key={i} className="mb-6" style={{
              color: fg, fontSize: 16, lineHeight: 2.5,
              letterSpacing: "0.04em",
              fontFamily: dark ? "inherit" : "serif",
              textAlign: "justify",
              animation: `s-rise 700ms ${260 + i * 240}ms cubic-bezier(.2,.9,.2,1) both`,
            }}>
              {t}
            </p>
          ))}

          {ch.bodyFirst && <div className="mt-8">{children}</div>}
        </div>
      </div>

      <div className="px-7 pb-9 flex justify-center" style={{ flexShrink: 0 }}>
        {ready ? (
          <button
            onClick={(e) => { e.stopPropagation(); onNext && onNext(); }}
            className="px-9 py-3 flex items-center gap-3"
            style={{
              background: "transparent", border: `1px solid ${acc}`, color: acc,
              fontSize: 12, letterSpacing: "0.3em",
              animation: "s-fade 900ms 800ms both",
            }}>
            {cta || ch.cta || (index + 1 >= total ? "読み終える" : "つづく")}
            <span style={{ animation: "s-nudge 2s ease-in-out infinite" }}>▸</span>
          </button>
        ) : (
          <div style={{ color: sub, fontSize: 11, letterSpacing: "0.4em", animation: "s-pulse 1.6s ease-in-out infinite" }}>
            ・・・
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   算盤
   ========================================================================= */

/* 一つの数を珠で表す。上の珠は五、下の珠は一。 */
function Soroban({ value, digits = 6 }) {
  const ds = String(Math.round(value)).padStart(digits, " ").slice(-digits).split("");
  const W = 300, H = 140;
  const beam = 46, top = 12, bot = H - 12;
  const rodX = (i) => 30 + i * ((W - 60) / (digits - 1));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxWidth: 320 }}>
      <rect x="6" y="6" width={W - 12} height={H - 12} fill="none" stroke={P41.ink} strokeWidth="2" />
      <line x1="6" y1={beam} x2={W - 6} y2={beam} stroke={P41.ink} strokeWidth="2.5" />
      {ds.map((d, i) => {
        const x = rodX(i);
        const n = d === " " ? 0 : parseInt(d, 10);
        const upper = n >= 5;
        const lower = n % 5;
        return (
          <g key={i}>
            <line x1={x} y1="8" x2={x} y2={H - 8} stroke={P41.rule} strokeWidth="1.2" />
            {/* 五玉 */}
            <ellipse cx={x} cy={upper ? beam - 9 : top + 9} rx="10" ry="5"
              fill={upper ? P41.ink : P41.ink2}
              style={{ transition: "cy 420ms cubic-bezier(.3,1.4,.4,1), fill 420ms ease" }} />
            {/* 一玉 */}
            {[0, 1, 2, 3].map((k) => {
              const active = k < lower;
              const cy = active ? beam + 11 + k * 11 : bot - 9 - (3 - k) * 11;
              return (
                <ellipse key={k} cx={x} cy={cy} rx="10" ry="5"
                  fill={active ? P41.ink : P41.ink2}
                  style={{ transition: "cy 420ms cubic-bezier(.3,1.4,.4,1), fill 420ms ease" }} />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/* 一つの升目を、実際に手で解く */
const SOROBAN_STEPS = [
  { v: 630, cap: "期首の船腹、六三〇を置く", note: "単位は万総トン" },
  { v: 630, cap: "損耗率は三分。まず三倍する", note: "六三〇 × 三 = 一八九〇" },
  { v: 1890, cap: "一八九〇", note: "位取りはあとで直す" },
  { v: 189, cap: "百分の一に戻して、一八・九", note: "この期に沈む船の量" },
  { v: 65, cap: "造船は六・五", note: "船台の許す上限" },
  { v: 124, cap: "差引、マイナス一二・四", note: "升目ひとつが、これで埋まる" },
];

function SorobanWork({ onDone }) {
  const t = useTick(2100, SOROBAN_STEPS.length - 1);
  const st = SOROBAN_STEPS[t];
  useEffect(() => { if (t >= SOROBAN_STEPS.length - 1 && onDone) onDone(); }, [t]);

  return (
    <div className="mb-8">
      <div className="flex justify-center mb-4"><Soroban value={st.v} /></div>
      <div className="px-4 py-4" style={{ background: P41.paper, border: `1px solid ${P41.rule}` }}>
        <div style={{ color: P41.ink, fontSize: 15, fontFamily: "serif", lineHeight: 1.9 }}>
          {st.cap}
        </div>
        <div style={{ color: P41.ink3, fontSize: 11, lineHeight: 1.9, marginTop: 4 }}>
          {st.note}
        </div>
      </div>
      <div className="mt-3 flex gap-1">
        {SOROBAN_STEPS.map((_, k) => (
          <div key={k} style={{ flex: 1, height: 2, background: k <= t ? P41.ink : P41.rule }} />
        ))}
      </div>
      {t >= SOROBAN_STEPS.length - 1 && (
        <div className="mt-4 px-4 py-3" style={{ border: `1px solid ${P41.ink}`, animation: "s-rise 620ms both" }}>
          <span style={{ color: P41.ink2, fontSize: 12, lineHeight: 2 }}>
            この表には、船腹・石油・鉄鋼の三欄が四半期ごとに並ぶ。十四期ぶんで、埋めるべき升目はおよそ二百。
          </span>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   図：三つの資源の輪
   ========================================================================= */

function Ring({ reverse, dim }) {
  const cx = 130, cy = 118, r = 70, ri = 42;
  const col = reverse ? P41.red : P41.ink2;
  const nodes = (reverse
    ? [["輸送船が減る", -90], ["造れる船が減る", 180], ["鉄鋼が減る", 90], ["運べる量が減る", 0]]
    : [["輸送船", -90], ["資源を運ぶ", 0], ["鉄鋼ができる", 90], ["船を造る", 180]]
  ).map(([t, a]) => ({
    t, x: cx + r * Math.cos((a * Math.PI) / 180), y: cy + r * Math.sin((a * Math.PI) / 180),
  }));

  const pt = (a) => [cx + ri * Math.cos((a * Math.PI) / 180), cy + ri * Math.sin((a * Math.PI) / 180)];
  const arc = (a1, a2, sw) => {
    const [x1, y1] = pt(a1), [x2, y2] = pt(a2);
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${ri} ${ri} 0 0 ${sw} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const segs = reverse
    ? [[-90, -180], [-180, -270], [-270, -360], [-360, -450]].map(([a, b]) => arc(a - 18, b + 18, 0))
    : [[-90, 0], [0, 90], [90, 180], [180, 270]].map(([a, b]) => arc(a + 18, b - 18, 1));

  const ring = `M ${cx} ${cy - ri} A ${ri} ${ri} 0 0 1 ${cx} ${cy + ri} A ${ri} ${ri} 0 0 1 ${cx} ${cy - ri}`;

  return (
    <svg viewBox="0 0 260 240" className="w-full mx-auto" style={{ maxWidth: 290, opacity: dim ? 0.35 : 1 }}>
      <defs>
        <marker id={`m-${reverse}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 z" fill={col} />
        </marker>
      </defs>
      {segs.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={col} strokeWidth={reverse ? 2 : 1.2}
          markerEnd={`url(#m-${reverse})`} />
      ))}
      <circle r="3.4" fill={col}>
        <animateMotion key={String(reverse)} dur={reverse ? "2.6s" : "5s"} repeatCount="indefinite"
          path={ring} calcMode="linear"
          keyPoints={reverse ? "1;0" : "0;1"} keyTimes="0;1" />
      </circle>
      <text x={cx} y={cy + 4} textAnchor="middle" fill={col} fontSize="11" letterSpacing="3">
        {reverse ? "逆回り" : "順回り"}
      </text>
      {nodes.map((n, i) => (
        <g key={i}>
          <rect x={n.x - 48} y={n.y - 13} width="96" height="26" fill={P41.paper}
            stroke={i === 0 ? col : P41.rule} strokeWidth={i === 0 ? 2 : 1} />
          <text x={n.x} y={n.y + 4} textAnchor="middle" fill={reverse ? P41.red : P41.ink} fontSize="11">
            {n.t}
          </text>
        </g>
      ))}
      <line x1="130" y1="12" x2="130" y2="28" stroke={P41.red} strokeWidth="2"
        markerEnd={`url(#m-${reverse})`} />
      <text x="139" y="12" fill={P41.red} fontSize="9">沈む</text>
    </svg>
  );
}

/* =========================================================================
   図：帳簿が自動で埋まる
   ========================================================================= */

function LedgerFall({ onDone, done }) {
  const t = useTick(340, done ? 0 : LEDGER.length);
  const shown = done ? LEDGER.length : t;
  useEffect(() => { if (t >= LEDGER.length && onDone) onDone(); }, [t]);
  const rows = LEDGER.slice(0, shown);
  const last = rows[rows.length - 1];

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          ["輸送船", last ? last[1] : 630, "万総トン", last && last[1] < 400 ? P41.red : P41.ink],
          ["石油", last ? last[2] : 840, "万kl", last && last[2] < 200 ? P41.red : P41.ink],
        ].map(([l, v, u, c]) => (
          <div key={l} className="px-3 py-3" style={{ background: P41.paper, border: `1px solid ${P41.rule}` }}>
            <div style={{ color: P41.ink3, fontSize: 9, letterSpacing: "0.2em" }}>{l}</div>
            <div style={{ color: c, fontFamily: "ui-monospace, monospace", fontSize: 28, lineHeight: 1.2 }}>
              {v}
            </div>
            <div style={{ color: P41.ink3, fontSize: 9 }}>{u}</div>
          </div>
        ))}
      </div>

      <div className="px-3 py-2" style={{
        background: P41.paper, border: `1px solid ${P41.rule}`,
        height: 132, overflow: "hidden", display: "flex", flexDirection: "column-reverse",
      }}>
        {rows.slice().reverse().map((r) => (
          <div key={r[0]} className="flex justify-between" style={{
            fontFamily: "ui-monospace, monospace", fontSize: 11, lineHeight: 1.9,
            color: r[2] <= 0 ? P41.red : P41.ink2,
            animation: "s-fade 300ms both",
          }}>
            <span>{r[0]}</span>
            <span>差引 {r[3]}</span>
          </div>
        ))}
      </div>

      <div className="mt-3" style={{ height: 3, background: P41.rule }}>
        <div style={{
          width: `${(shown / LEDGER.length) * 100}%`, height: "100%", background: P41.ink,
          transition: "width 320ms linear",
        }} />
      </div>
      <div className="mt-2 text-center" style={{ color: P41.ink3, fontSize: 10 }}>
        {shown >= LEDGER.length
          ? "一九四五年一月 — 石油が尽きた"
          : `${last ? last[0] : "1941Q4"} を積算中`}
      </div>
    </div>
  );
}

/* =========================================================================
   図：モンテカルロの扇
   ========================================================================= */

function Fan() {
  const runs = useMemo(() => {
    const out = [];
    for (let k = 0; k < 70; k++) {
      let o = 840; const pts = [];
      for (let i = 0; i < 16; i++) {
        const noise = 1 + (Math.random() - 0.5) * 0.38;
        o -= (30 + i * 7) * noise;
        pts.push(Math.max(o, -170));
      }
      out.push(pts);
    }
    return out;
  }, []);

  /* CSS のキーフレームに頼らず、状態で少しずつ引く。
     何本まで引き終えたかを step、その線を何点まで引いたかを grow で持つ。 */
  const step = useTick(26, runs.length);
  const grow = useTick(70, 16);

  const W = 300, H = 152, PAD = 6;
  const x = (i) => PAD + (i / 15) * (W - PAD * 2);
  const y = (o) => H - PAD - ((Math.min(Math.max(o, -170), 900) + 170) / 1070) * (H - PAD * 2);

  const crossed = runs.filter((r) => r.some((o) => o <= 0)).length;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ background: P26.panel }}>
        <line x1={PAD} y1={y(0)} x2={W - PAD} y2={y(0)}
          stroke={P26.red} strokeWidth="0.9" strokeDasharray="3 3" />
        {runs.slice(0, step).map((r, k) => (
          <polyline key={k} fill="none" stroke={P26.cyan} strokeWidth="0.7" opacity="0.2"
            points={r.slice(0, Math.max(grow, 2)).map((o, i) => `${x(i)},${y(o)}`).join(" ")} />
        ))}
        <text x={PAD + 3} y={y(0) - 5} fill={P26.red} fontSize="8">石油の尽きる線</text>
      </svg>
      <div className="flex justify-between mt-1" style={{ color: P26.dim, fontSize: 9 }}>
        <span>一九四一年十二月</span>
        <span style={{ fontFamily: "ui-monospace, monospace" }}>
          {step} / {runs.length} 通り
        </span>
        <span>一九四五年秋</span>
      </div>
      {step >= runs.length && grow >= 16 && (
        <div className="mt-3 px-4 py-3" style={{ border: `1px solid ${P26.red}` }}>
          <span style={{ color: P26.red, fontSize: 13, lineHeight: 1.9 }}>
            {runs.length} 通りのうち {crossed} 通りが、線を下へ抜けた
          </span>
        </div>
      )}
    </div>
  );
}


/* =========================================================================
   二つの上限
   ========================================================================= */

const SWEEP = [5, 6, 7, 8, 9, 10, 11, 13, 16, 20, 26, 34, 45, 60, 75, 90];

function Bottleneck() {
  const t = useTick(300, SWEEP.length - 1);
  const pct = SWEEP[t];
  const fromSteel = 145 * (pct / 100) * 0.52;
  const yard = 6.5;
  const build = Math.min(fromSteel, yard);
  const bound = fromSteel > yard;
  const scale = 70;

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-baseline justify-between">
        <span style={{ color: P26.dim, fontSize: 11 }}>造船へ回す鉄の割合</span>
        <span style={{ color: P26.text, fontFamily: "ui-monospace, monospace", fontSize: 20 }}>{pct}％</span>
      </div>

      {[
        ["鉄からできる船", fromSteel, bound ? P26.dim : P26.cyan],
        ["船台で組める上限", yard, bound ? P26.amber : P26.dim],
      ].map(([l, v, c]) => (
        <div key={l} className="mb-3">
          <div className="flex justify-between mb-1">
            <span style={{ color: P26.text, fontSize: 12 }}>{l}</span>
            <span style={{ color: c, fontSize: 12, fontFamily: "ui-monospace, monospace" }}>
              {v.toFixed(1)}
            </span>
          </div>
          <div style={{ height: 12, background: P26.panel2 }}>
            <div style={{ width: `${Math.min((v / scale) * 100, 100)}%`, height: "100%", background: c }} />
          </div>
        </div>
      ))}

      <div className="mt-2 flex gap-1">
        {SWEEP.map((p, k) => (
          <div key={p} style={{
            flex: 1, height: 2,
            background: k <= t ? (145 * (p / 100) * 0.52 > 6.5 ? P26.amber : P26.cyan) : P26.line,
          }} />
        ))}
      </div>

      <div className="mt-4 px-4 py-4" style={{ border: `2px solid ${bound ? P26.amber : P26.cyan}` }}>
        <div className="flex items-baseline justify-between mb-2">
          <span style={{ color: P26.text, fontSize: 12 }}>実際に造れる船</span>
          <span style={{
            color: bound ? P26.amber : P26.cyan,
            fontFamily: "ui-monospace, monospace", fontSize: 22,
          }}>
            {build.toFixed(1)} <span style={{ fontSize: 11 }}>万総トン</span>
          </span>
        </div>
        <div style={{ color: bound ? P26.amber : P26.cyan, fontSize: 12, lineHeight: 1.9 }}>
          {bound
            ? "船台が上限になっている。鉄をこれ以上回しても、造れる船は増えない"
            : "鉄が上限になっている。回した分だけ船が増える"}
        </div>
        {t >= SWEEP.length - 1 && (
          <div className="mt-3 pt-3" style={{ borderTop: `1px dashed ${P26.line}`, animation: "s-rise 620ms both" }}>
            <span style={{ color: P26.text, fontSize: 12, lineHeight: 1.9 }}>
              入れ替わりが起きるのは、造船へ一割を回したあたりである。
              あの夏に私が用いていたのは三割五分だから、とうにその先にいた。
              鉄の割り振りをどう書き改めても、造れる船は一隻も増えていなかったことになる。
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   最適化
   ========================================================================= */

const CURVE = [
  [5, 37.08], [10, 38.07], [15, 38.51], [20, 38.98], [25, 39.44], [30, 39.8],
  [35, 39.94], [40, 40.06], [45, 40.18], [50, 40.27], [55, 40.27], [60, 40.1],
  [65, 39.7], [70, 39.3], [75, 38.91], [80, 38.49], [85, 38.09], [90, 37.72],
];

function HillClimb() {
  const t = useTick(230, CURVE.length + 2);
  const seen = CURVE.slice(0, Math.min(t, CURVE.length));
  const done = t > CURVE.length;
  const best = seen.length ? seen.reduce((a, b) => (b[1] > a[1] ? b : a)) : null;

  const W = 300, H = 160, PAD = 26;
  const lo = 36.6, hi = 40.7;
  const x = (p) => PAD + ((p - 5) / 85) * (W - PAD * 2);
  const y = (m) => H - PAD - ((m - lo) / (hi - lo)) * (H - PAD * 2);
  const fm = (m) => `${Math.floor(m / 12)}年${Math.round(m % 12)}か月`;

  return (
    <div className="mb-8">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ background: P26.panel }}>
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke={P26.line} strokeWidth="1" />
        <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke={P26.line} strokeWidth="1" />
        <text x={PAD - 4} y={PAD + 4} textAnchor="end" fill={P26.dim} fontSize="7">長い</text>
        <text x={PAD - 4} y={H - PAD} textAnchor="end" fill={P26.dim} fontSize="7">短い</text>
        <text x={PAD} y={H - PAD + 12} fill={P26.dim} fontSize="7">造船 5％</text>
        <text x={W - PAD} y={H - PAD + 12} textAnchor="end" fill={P26.dim} fontSize="7">90％</text>

        {seen.length > 1 && (
          <polyline fill="none" stroke={P26.cyan} strokeWidth="1.4" opacity="0.75"
            points={seen.map(([p, m]) => `${x(p)},${y(m)}`).join(" ")} />
        )}
        {seen.map(([p, m], i) => (
          <circle key={p} cx={x(p)} cy={y(m)} r={i === seen.length - 1 && !done ? 4 : 2.4}
            fill={i === seen.length - 1 && !done ? P26.amber : P26.cyan} />
        ))}
        {done && best && (
          <g>
            <line x1={x(best[0])} y1={PAD} x2={x(best[0])} y2={H - PAD}
              stroke={P26.cyan} strokeWidth="0.8" strokeDasharray="3 3" />
            <circle cx={x(best[0])} cy={y(best[1])} r="5.5" fill="none" stroke={P26.cyan} strokeWidth="2" />
            <text x={x(best[0])} y={y(best[1]) - 11} textAnchor="middle" fill={P26.cyan} fontSize="9">
              {best[0]}％
            </text>
          </g>
        )}
      </svg>

      <div className="mt-3 px-4 py-3" style={{ background: P26.panel2, border: `1px solid ${P26.line}` }}>
        {!done ? (
          <div style={{ color: P26.text, fontSize: 12, lineHeight: 1.9 }}>
            <span style={{ fontFamily: "ui-monospace, monospace", color: P26.amber }}>
              {seen.length} / {CURVE.length}
            </span>
            {" "}通りを試している
            {seen.length > 0 && (
              <span style={{ color: P26.dim }}>
                {" "}— 造船 {seen[seen.length - 1][0]}％ なら {fm(seen[seen.length - 1][1])}
              </span>
            )}
          </div>
        ) : (
          <div style={{ color: P26.cyan, fontSize: 13, lineHeight: 1.9 }}>
            最も長くもつのは 造船 {best[0]}％ のとき。{fm(best[1])}。
            <div style={{ color: P26.dim, fontSize: 11, marginTop: 4 }}>
              最も短い 5％ のときは {fm(CURVE[0][1])}。両端との差は三か月ほどしかない。
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


/* =========================================================================
   図：信用の帯
   ========================================================================= */

function CreditBar({ value, frozen, submitted }) {
  const marks = [["護衛", 30], ["一元管理", 55], ["撤兵", 85]];
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span style={{ color: P26.dim, fontSize: 10, letterSpacing: "0.25em" }}>あなたの信用</span>
        <span style={{
          color: frozen ? P26.red : P26.cyan,
          fontFamily: "ui-monospace, monospace", fontSize: 22,
        }}>
          {value} / 100
        </span>
      </div>
      <div className="relative" style={{ height: 10, background: P26.panel2 }}>
        <div style={{
          width: `${value}%`, height: "100%",
          background: frozen ? P26.red : P26.cyan,
          transition: "width 900ms cubic-bezier(.2,.9,.2,1)",
        }} />
        {marks.map(([, v]) => (
          <div key={v} className="absolute" style={{
            left: `${v}%`, top: -4, bottom: -4, width: 1,
            background: value >= v ? (frozen ? P26.red : P26.cyan) : P26.dim,
          }} />
        ))}
      </div>
      <div className="relative mt-1" style={{ height: 26 }}>
        {marks.map(([l, v]) => (
          <div key={v} className="absolute text-center" style={{
            left: `${v}%`, transform: "translateX(-50%)",
            color: value >= v ? P26.cyan : P26.dim, fontSize: 8, whiteSpace: "nowrap",
          }}>
            <div>{v}</div><div>{l}</div>
          </div>
        ))}
      </div>
      {submitted != null && (
        <div className="mt-2" style={{ color: frozen ? P26.red : P26.dim, fontSize: 11, lineHeight: 1.8 }}>
          提出した見通し {submitted} 件 ／ 答え合わせ済み {frozen ? 0 : submitted} 件
        </div>
      )}
    </div>
  );
}


/* =========================================================================
   本文
   ========================================================================= */

const KANJI = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十"];

const CHAPTERS = [
  {
    era: 1941, n: 1, title: "名札",
    body: [
      "辞令には出向とのみあり、行き先が何をする場所であるかは記されていなかった。市ヶ谷の門をくぐってはじめて、それが総力戦研究所という新設の機関であることを知った。",
      "講堂には三十五名が集められていた。逓信、商工、大蔵、陸軍、海軍、日本銀行、同盟通信、南満州鉄道。出どころはばらばらで、共通しているのは年齢だけであった。私は三十四になったばかりだった。",
      "最初に言い渡されたのは、この場で所属を名乗るなということである。机上に伏せられた名札には、氏名のほかに何も刷られていなかった。",
    ],
  },
  {
    era: 1941, n: 2, title: "藁半紙",
    body: [
      "与えられたのは、企画院から回ってきた積算表の束であった。",
      "藁半紙は指の脂を吸ってすぐに黒ずむ。謄写版の藍のインクは、湿気の多い日には字の縁が滲んだ。計算はすべて算盤による。桁をひとつ違えれば、その頁は初めからやり直しになる。",
      "私に割り当てられたのは船であった。正しくは船腹量という。国の持つ輸送船を、積みうる容積で数え合わせた数字である。開戦時で六百三十万総トン。大型の貨物船にして、およそ千隻ぶんにあたる。",
    ],
  },
  {
    era: 1941, n: 3, title: "珠", visual: "soroban",
    body: [
      "計算のやり方を書いておく。ある四半期に沈む船の量を出すには、期首の船腹に損耗率を掛ける。ただそれだけのことである。",
      "だが算盤では、掛けるという操作がそのまま一つの手続きになる。三分を掛けるなら、まず三倍して、位を二つ落とす。落とし忘れれば答えは百倍になり、隣の欄と合わなくなってはじめて気づく。",
      "私は毎晩、その日に埋めた欄をもう一度なぞった。指が覚えているうちは、目より指のほうが確かだった。",
    ],
  },
  {
    era: 1941, n: 4, title: "輪", visual: "ring",
    body: [
      "三週ほど帳簿に向かううち、私は自分の扱う数字がそれ一つで立っていないことに気がついた。",
      "石油は船で運ぶ。船は鉄で造る。その鉄の材料である鉄鉱石も石炭も、やはり船で運ぶ。",
      "船が減れば鉄が減る。鉄が減れば船が造れない。船が造れなければ、船はさらに減る。三つは輪をなしていた。",
    ],
  },
  {
    era: 1941, n: 5, title: "符号", visual: "ringrev",
    body: [
      "引き算の答えが負に転じたのは、七月の終わりであった。",
      "その期に造りうる船は六万五千総トン。沈む船は十八万九千総トン。差引はマイナス十二万四千。私は三度検算し、三度とも同じ数字を得た。",
      "輪が、逆に回りはじめていた。",
      "始末に負えないのは、この輪に外から手を差し入れる場所がないことである。増やすべきものが、増やすための手段を兼ねている。鉄を増やそうにも、鉄鉱石を運ぶ船がない。船を造ろうにも、その鉄がない。",
      "配分をいかに組み替えたところで、変わるのは速さだけで、向きは戻らない。藁半紙の上で、私は国が保たぬという結論に行き当たっていた。",
    ],
  },
  {
    era: 1941, n: 6, title: "四十二か月", visual: "ledger",
    body: [
      "あとは、それを何期先まで延ばすかという作業であった。",
      "四半期ごとに船腹、石油、鉄鋼の三つを一枚の表へ落とし、次の期の頭へ繰り越す。窓を開けても風は入らず、講堂には算盤の玉の音だけが残った。",
      "夏の終わるころ、私の表は十四枚になっていた。",
    ],
  },
  {
    era: 1941, n: 7, title: "模擬内閣", visual: "ministers",
    body: [
      "八月の末、私たちは模擬内閣を開いた。各人が大臣の役を割り当てられ、実際の閣議と同じ手順で議事を進める。私は資料を配る側にまわった。",
      "読み上げられた結論は短いものであった。開戦より二年ないし三年で資源は尽き、戦争の継続は不可能となる。日本必敗。",
    ],
  },
  {
    era: 1941, n: 8, title: "講評", visual: "stamp",
    body: [
      "答申は退けられた。",
      "数字を否定した者はいない。誤りを指摘されたわけでもない。退けられた理由は、それが机上の話であるという一点であった。実際の戦争には、計算に入らぬものがある、と。",
      "奇襲。士気。天佑。",
      "私は反論しなかった。反論に足るものを、私は何ひとつ持っていなかった。",
    ],
  },
  {
    era: 1941, n: 9, title: "打率", visual: "credit",
    body: [
      "のちのちまで、私はあの部屋のことを繰り返し考えた。",
      "私たちの数字は具体的であった。曖昧なところは一つもない。それでも通らなかった。なぜか。",
      "私たちの見通しは、ただの一度も答え合わせを経ていなかったからである。",
      "四十二か月先に何が起きるかを言い当てたところで、それが正しかったと知れるのは四十二か月ののちだ。あの部屋には、誰の見通しがこれまでどれだけ当たってきたかという記録が、どこにもなかった。",
      "的中の履歴を持たぬ者が並んだ席では、算盤で積み上げた数字と、必ず勝つという確信とが、同じ重さで置かれる。",
    ],
  },
  {
    era: 1941, n: 10, title: "海の向こう",
    body: [
      "同じ年、同じ種類の問いに向かっていた者たちが、海の向こうにいた。",
      "英国の海軍は、物理学者や生物学者を集めた小さな部署を設けていた。彼らは船団の被害記録を統計にかけ、船団は大きくしたほうが沈む割合は下がる、という結論を得た。直感には反する。だが理屈は単純であった。潜水艦に見つかって狙われるのは主として船団の外周であり、外周は船の数ほどには増えないからである。",
      "彼らの道具もまた、計算尺と手回しの計算機であった。私たちと大差はない。",
      "違ったのは、その結論が数週のうちに実際の作戦へ移されたことである。",
    ],
  },
  {
    era: 1941, n: 11, title: "十二月八日",
    body: [
      "十二月八日の朝、私は下宿の受信機でそれを聞いた。",
      "講堂へ着いても、誰も何も言わなかった。夏に作った表がまだ壁に貼られたままで、私の書いた差引の欄は、そこだけが赤かった。",
    ],
  },
  {
    era: 1941, n: 12, title: "そのあと",
    body: [
      "六百三十万総トンあった輸送船は、四年ののちに二百万を割った。石油は一九四五年の初めに底を突いた。",
      "私たちの表と、この国が実際にたどった線は、おおむね重なっていた。",
      "正しかったことに、意味はなかった。",
    ],
    cta: "——",
  },

  /* ---- 現代へ ---- */
  {
    era: 2026, n: 13, title: "もし、あの机の上に",
    body: [
      "ここから先は、いまの話である。",
      "あの講堂に現代の計算機が置かれていたなら、何が変わっただろうか。同じ日付へ戻ってみる。船も石油も鉄も、寸分たがわぬ数字から始める。",
    ],
  },
  {
    era: 2026, n: 14, title: "何百通りの未来", visual: "fan",
    body: [
      "先の読めぬところを乱数で振り、同じ計算を何百回となく繰り返す。モンテカルロ法という。",
      "夏をひとつ費やした四十二か月ぶんの積算が、いまであれば瞬きのあいだに終わる。しかも一通りではない。何百通りの未来が、同時に走る。",
      "そして、そのすべての線が同じ場所を横切る。",
      "答えは変わらなかった。変わったのは、そこへ辿り着くまでの速さと、確からしさだけである。",
    ],
  },
  {
    era: 2026, n: 15, title: "二つの上限", visual: "bottleneck", bodyFirst: true,
    body: [
      "計算が速くなると、それまで見えなかったものが見えてくる。",
      "船が何隻造れるかは、二つの数で決まる。鉄から造れる量と、船台で組める量だ。実際に出来上がるのは、そのうち小さいほうにすぎない。",
      "私が書き換えていたのは、前者だけであった。造船へ一割も回せば、鉄から造れる量は船台の能力をとうに追い越している。そこから先は、鉄をいくら積み増したところで一隻も増えない。",
      "造れる船の数を決めていたのは、終始、船台のほうであった。私が書き改めていたのはもう一方の数字であり、そちらは結果に何ひとつ影響していない。",
    ],
  },
  {
    era: 2026, n: 16, title: "山", visual: "hill", bodyFirst: true,
    body: [
      "では、鉄の割り振りをどこに定めるのが最も良いのか。",
      "総当たりで解く。五分刻みに十八通り、それぞれについて四年ぶんを最後まで走らせ、石油の尽きるまでの月数を測る。人の手なら何十年もかかる計算が、いまは数えるほどの時間で済む。",
      "並べてみると、答えは山の形をしていた。造船に寄せれば船は増える。だが兵器が減れば前線が崩れ、船はかえって多く沈む。二つの力が釣り合う一点が、どこかにある。",
      "頂は造船五割のあたりにあった。そして頂と裾との差は、三か月ほどしかなかった。",
    ],
  },
  {
    era: 2026, n: 17, title: "効くもの、効かないもの", visual: "levers",
    body: [],
  },
  {
    era: 2026, n: 18, title: "触れないことになっているもの", visual: "locks",
    body: [
      "効くものは、計算の外側にあった。国力ではなく、動かせぬことになっていた前提のほうである。",
      "以下の三つは、いずれも一九四一年に実在した選択肢だ。知られていなかったのではない。誰も触れぬことになっていた、それだけのことである。",
      "現代の計算機を手にしたいま、順に試してみる。",
    ],
  },
  {
    era: 2026, n: 19, title: "一つめ　護衛", visual: "shift1",
    body: [
      "護衛の艦を船団に付け、船団そのものを大きくする。それだけで沈む船が四割ほど減り、石油の尽きる時期が半年ぶん先へ動いた。",
      "十章に記した、英国のあの小さな部署が得たのとまったく同じ結論である。あちらでは、それが数週のうちに作戦へ移された。この国で海上護衛総司令部が置かれるのは、開戦から二年ののち、一九四三年十一月である。",
      "知らなかったのではない。順序が後だったのだ。",
      "同じ一つの正しさでも、いつ卓に載るかで値が違う。開戦の前に容れられていれば、戦そのものの形が変わったかもしれない。二年遅れて容れられたそれは、破綻を半年ずらす延命にしかならなかった。",
      "知識の価値は、中身ではなく、届く時刻で決まる。",
    ],
  },
  {
    era: 2026, n: 20, title: "二つめ　配り方", visual: "shift2",
    body: [
      "陸海軍と民間とで分かれていた船の配当を、一か所にまとめる。空荷のまま戻る航海が消え、運びうる量が二割五分ふえた。",
      "船は一隻も増えていない。同じ船を、配り方だけ改めた。それだけで、期間内の破綻そのものが消えた。",
      "つまりこの国に足りなかったのは、船でも鉄でもなかったということになる。足りなかったのは、それを一つの盤として眺める者である。",
      "この案が通らなかったのは、計算の問題ではない。船を差し出すことが、自らの取り分を手放すことに等しかったからだ。分けて持てば、合わせたときの数は誰の目にも入らない。",
    ],
  },
  {
    era: 2026, n: 21, title: "三つめ　撤兵", visual: "silence",
    body: [
      "三つめだけは、どうしても指せない。数が足りないのではなかった。",
      "撤兵に反対する者が持ち出したのは、石油でも船でもない。ここで退けば、これまでに散った将兵に何と申し開きをするのか、という一言である。",
      "私はその問いに、万総トンで答えることができない。",
      "払った犠牲は、帳簿の上ではとうに取り戻せぬものとして書き落としてよい数字である。ところが人の口に上るとき、それは差し引かれるどころか、退くことを禁じる根拠へ変わる。多く失った者ほど、退けなくなる。",
      "若い研究員が三十五人集まって、これを覆せたかと問われれば、覆せなかったと答えるほかない。私たちが持っていたのは数字だけで、この一言に釣り合う言葉を、誰ひとり用意していなかった。",
      "意思決定の話は、ここで終わっている。この先は、別の領分だ。",
    ],
  },
  {
    era: 2026, n: 22, title: "歴史に、もしもは要らない",
    body: [
      "三つ試して、二つは動き、一つは指せなかった。ここで、二つのもしもが同時に潰えている。",
      "ひとつ。もし彼らが正しく計算していたなら——彼らは正しく計算していた。答えは夏のうちに出ており、直すべきところがない。",
      "ふたつ。もし彼らに現代の計算機があったなら——与えてみた。答えは同じ場所へ落ち、最も効く一手には、やはり届かなかった。",
      "どちらの筋道でも、詰まっていたのは計算ではない。敗れたのは分析ではなく、意思決定である。",
      "三つめに至っては、算術の届く範囲の外にあった。数の入らぬ項を前にして、数理モデルは解を返さない。人もまた、返せなかった。",
      "あの戦争にもしもを差し挟む余地は、少なくとも算術の側には、残っていない。",
    ],
  },
  {
    era: 2026, n: 23, title: "封筒", visual: "verdict",
    body: [],
  },
  {
    era: 2026, n: 24, title: "平時", visual: "peace", bodyFirst: true,
    body: [
      "では、いまの私たちは何をすればよいのか。",
      "答えは、危機が来てから分析を始めるのでは遅い、という一点に尽きる。分析そのものは速くなった。速くならなかったのは、その分析を聞いてもらうために要るもののほうである。",
      "まず、数字を出す側にできることがある。",
    ],
  },
];

/* =========================================================================
   章のなかの動き
   ========================================================================= */

function MinistersInline() {
  const LINES = [
    ["陸", "陸軍を代表する席から", "数字は承った。だが貴官は、これまで散った将兵に何と申し開きをするのか。"],
    ["海", "海軍を代表する席から", "計算に誤りは見当たらん。だがそれは企画院の所管である。艦をどう使うかは、こちらが決める。"],
    ["企", "企画院を代表する席から", "この場の空気を、貴官もお読みいただきたい。両省がその意向でない以上、申し上げられることはない。"],
  ];
  const t = useTick(1600, LINES.length);
  return (
    <div className="space-y-6 mb-8">
      {LINES.slice(0, t).map(([p, n, l], i) => (
        <div key={i} className="flex gap-4" style={{ animation: "s-rise 640ms both" }}>
          <div className="shrink-0 flex items-center justify-center" style={{
            width: 40, height: 40, border: `1px solid ${P41.rule}`,
            color: P41.ink, fontFamily: "serif", fontSize: 16,
          }}>{p}</div>
          <div className="flex-1">
            <div style={{ color: P41.ink3, fontSize: 10, letterSpacing: "0.2em" }} className="mb-2">{n}</div>
            <p style={{ color: P41.ink2, fontSize: 15, lineHeight: 2.3, fontFamily: "serif" }}>「{l}」</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function StampInline() {
  const t = useTick(1100, 2);
  return (
    <div className="flex items-center justify-center mb-8" style={{ minHeight: 150 }}>
      {t >= 1 && (
        <div style={{ animation: "s-stamp 800ms cubic-bezier(.3,1.5,.4,1) both" }}>
          <div className="px-9 py-5" style={{ border: `4px double ${P41.red}`, color: P41.red }}>
            <span style={{ fontSize: 32, letterSpacing: "0.35em", fontWeight: 700, fontFamily: "serif" }}>
              却 下
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function LeversInline() {
  const t = useTick(900, 4);
  const BARS = [
    ["鉄を船へ回すか、兵器へ回すか", 8, P26.dim, "三か月"],
    ["海上護衛を優先する", 55, P26.cyan, "半年"],
    ["船腹を一元管理する", 78, P26.cyan, "九か月以上"],
    ["中国から撤兵する", 100, P26.amber, "戦争そのものが変わる"],
  ];
  return (
    <div>
      <p className="mb-6" style={{ color: P26.text, fontSize: 16, lineHeight: 2.5, animation: "s-rise 700ms both" }}>
        割り振りを最も良いところへ定めてなお、延びるのは三か月である。ならば、ほかに動かせるものはないのか。
        手を一つずつ変えて、破綻がどれだけ先へ延びるかを比べてみる。感度分析という。
      </p>
      <div className="space-y-4 mb-8">
        {BARS.slice(0, t).map(([l, w, c, v]) => (
          <div key={l} style={{ animation: "s-rise 520ms both" }}>
            <div className="flex justify-between mb-1 gap-2">
              <span style={{ color: P26.text, fontSize: 12 }}>{l}</span>
              <span style={{ color: c, fontSize: 11, whiteSpace: "nowrap" }}>{v}</span>
            </div>
            <div style={{ height: 10, background: P26.panel2 }}>
              <div style={{ width: `${w}%`, height: "100%", background: c, transition: "width 900ms cubic-bezier(.2,.9,.2,1)" }} />
            </div>
          </div>
        ))}
      </div>
      {t >= 4 && (
        <p style={{ color: P26.text, fontSize: 16, lineHeight: 2.5, animation: "s-rise 700ms both" }}>
          最も上にあるのが、あの夏に私へ許されていた唯一の裁量である。
          <b style={{ color: P26.amber }}>最も効かぬものを、私は夏のあいだずっと書き改めつづけていたことになる。</b>
        </p>
      )}
    </div>
  );
}

/* 触れられなかった三つを、そのまま並べる */
function LocksList() {
  const t = useTick(1000, 3);
  const L = [
    { n: "海上護衛を優先する", d: "護衛の艦を船団に付け、船団そのものを大きくする",
      w: "海軍は主力艦どうしの決戦で勝負を決めるものと考えていた。輸送船の護衛は後方の任であり、駆逐艦をそちらへ回すのは格が落ちるとされた。" },
    { n: "船腹を一元管理する", d: "陸海軍と民間で分かれた船の配当を、一か所でまとめて決める",
      w: "船を差し出すことは、自らの取り分を手放すことに等しい。どの役所も、まず自分の分を確保してから話をした。" },
    { n: "中国から撤兵する", d: "対米交渉の最大の障害を取り除く",
      w: "ここで退けば、これまでに散った将兵に何と言うのか。払った犠牲そのものが、退くことを禁じていた。" },
  ];
  return (
    <div className="mb-8 space-y-4">
      {L.slice(0, t).map((x, i) => (
        <div key={i} className="px-5 py-5"
          style={{ background: P26.panel, borderLeft: `3px solid ${P26.cyan}`, animation: "s-rise 700ms both" }}>
          <div style={{ color: P26.cyan, fontSize: 16, lineHeight: 1.6 }}>{x.n}</div>
          <div style={{ color: P26.text, fontSize: 12, lineHeight: 2, marginTop: 6 }}>{x.d}</div>
          <div className="mt-3 pt-3" style={{ borderTop: `1px dashed ${P26.line}` }}>
            <span style={{ color: P26.dim, fontSize: 10, letterSpacing: "0.25em" }}>触れられなかった理由</span>
            <p style={{ color: P26.amber, fontSize: 12, lineHeight: 2.1, marginTop: 6 }}>{x.w}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* 破綻の時期がどれだけ動いたか。軸だけでは読めないので、言葉で並べる。 */
function Shift({ to, gone, gain }) {
  const t = useTick(1000, 2);
  const bar = (frac, color) => (
    <div style={{ height: 10, background: P26.panel2 }}>
      <div style={{
        width: `${frac * 100}%`, height: "100%", background: color,
        transition: "width 900ms cubic-bezier(.2,.9,.2,1)",
      }} />
    </div>
  );

  return (
    <div className="mb-8 p-5" style={{ background: P26.panel, border: `1px solid ${P26.line}` }}>
      <div className="mb-5">
        <div className="flex items-baseline justify-between mb-2 gap-3">
          <span style={{ color: P26.dim, fontSize: 12 }}>何もしなければ</span>
          <span style={{ color: P26.dim, fontSize: 13, whiteSpace: "nowrap" }}>
            一九四五年一月に尽きる
          </span>
        </div>
        {bar(t >= 1 ? 0.62 : 0, P26.dim)}
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-2 gap-3">
          <span style={{ color: P26.cyan, fontSize: 12 }}>
            {gone ? "配り方を改めれば" : "護衛を優先すれば"}
          </span>
          <span style={{ color: P26.cyan, fontSize: 13, whiteSpace: "nowrap" }}>
            {gone ? "期間内に尽きない" : "一九四五年九月に尽きる"}
          </span>
        </div>
        {bar(t >= 2 ? (gone ? 1 : 0.78) : 0, P26.cyan)}
      </div>

      {t >= 2 && (
        <div className="mt-5 pt-4 text-center" style={{
          borderTop: `1px dashed ${P26.line}`, animation: "s-rise 620ms both",
        }}>
          <span style={{ color: P26.dim, fontSize: 11 }}>この一手で稼げた時間　</span>
          <span style={{ color: P26.cyan, fontSize: 17 }}>{gain}</span>
        </div>
      )}
    </div>
  );
}

/* 数理モデルが黙る場所 */
function Silence() {
  const t = useTick(1250, 6);
  const ROWS = [
    ["石油の備蓄", "八四〇", "万キロリットル"],
    ["輸送船", "六三〇", "万総トン"],
    ["鉄鋼", "一四五", "万トン"],
    ["損耗率", "三・〇", "パーセント"],
  ];

  return (
    <div className="mb-8">
      <div className="p-5" style={{ background: P26.panel, border: `1px solid ${P26.line}` }}>
        <div style={{ color: P26.dim, fontSize: 10, letterSpacing: "0.35em" }} className="mb-4">
          数理モデルに入れた項
        </div>

        {ROWS.slice(0, Math.min(t, 4)).map(([k, v, u]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-2"
            style={{ borderBottom: `1px solid ${P26.line}`, animation: "s-fade 500ms both" }}>
            <span style={{ color: P26.text, fontSize: 12 }}>{k}</span>
            <span style={{ color: P26.text, fontSize: 13 }}>
              {v}<span style={{ color: P26.dim, fontSize: 10 }}> {u}</span>
            </span>
          </div>
        ))}

        {t >= 5 && (
          <div className="flex items-baseline justify-between gap-3 py-3 mt-2"
            style={{ borderTop: `2px solid ${P26.red}`, animation: "s-rise 700ms both" }}>
            <span style={{ color: P26.red, fontSize: 12, lineHeight: 1.7 }}>
              散華した将兵への申し開き
            </span>
            <span style={{ color: P26.red, fontSize: 13, whiteSpace: "nowrap" }}>
              <span style={{ animation: "s-pulse 1.1s steps(1) infinite" }}>｜</span>
              <span style={{ color: P26.dim, fontSize: 10 }}> 単位がない</span>
            </span>
          </div>
        )}

        {t >= 6 && (
          <div className="mt-5 pt-5" style={{ borderTop: `1px dashed ${P26.line}`, animation: "s-rise 800ms both" }}>
            <div style={{ color: P26.dim, fontSize: 10, letterSpacing: "0.35em" }} className="mb-2">
              最適化の出力
            </div>
            <div style={{ color: P26.red, fontSize: 26, letterSpacing: "0.2em" }}>
              解 な し
            </div>
            <p className="mt-3" style={{ color: P26.text, fontSize: 12, lineHeight: 2.1 }}>
              数の入らぬ項を含む式は、解けない。最適も次善もない。
              数理モデルは、ここで黙る。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function VerdictInline({ prophecy }) {
  const actual = 3.5;
  const d = prophecy - actual;
  return (
    <div>
      <p className="mb-7" style={{ color: P26.text, fontSize: 16, lineHeight: 2.5 }}>
        はじめに、あなたは封筒へ一つの数字を入れた。日本は何年もちこたえたか、と問われて書いたものである。
      </p>
      <div className="grid grid-cols-2 gap-3 mb-7">
        {[
          ["あなたの見立て", prophecy.toFixed(1), "年", P26.amber, P26.line],
          ["資源が尽きるまで", actual.toFixed(1), "年（一九四五年一月）", P26.cyan, P26.cyan],
        ].map(([l, v, u, c, b]) => (
          <div key={l} className="px-4 py-6 text-center" style={{ background: P26.panel, border: `1px solid ${b}` }}>
            <div style={{ color: P26.dim, fontSize: 10 }}>{l}</div>
            <div style={{ color: c, fontFamily: "ui-monospace, monospace", fontSize: 36, lineHeight: 1.3 }}>{v}</div>
            <div style={{ color: P26.dim, fontSize: 10 }}>{u}</div>
          </div>
        ))}
      </div>
      <p style={{ color: P26.text, fontSize: 16, lineHeight: 2.5 }}>
        {Math.abs(d) < 0.6
          ? "ほぼ当てている。ただしあなたは、結末を知ったうえで書いた。あの夏の彼らは、知らぬまま同じ数字へ辿り着いている。"
          : d > 0
            ? `${d.toFixed(1)}年ぶん長く見ていたことになる。結末を知る者が書いた数字ですら、これだけずれる。知っていることと、正しく見積もることとは、別の技能である。`
            : `${Math.abs(d).toFixed(1)}年ぶん短く見ていたことになる。結末を知っていてなお、当てられるとはかぎらない。`}
      </p>
    </div>
  );
}


/* =========================================================================
   平時
   ========================================================================= */

function PeaceTime() {
  const t = useTick(1300, 6);

  const GROUPS = [
    {
      side: "数字を出す側",
      items: [
        {
          h: "外れうる言い方をする",
          b: "「たぶん厳しい」は、当たっても外れても記録に残らない。「三月までに在庫が二割を切る、確からしさは七割」と言えば、三月に答えが出る。外れる余地のある言い方だけが、次の一言の重みになる。",
        },
        {
          h: "言ったことと、その後を残す",
          b: "誰が、いつ、何と言い、どうなったか。それだけの帳面でよい。危機の最中には作れないから、平時に作る。",
        },
      ],
    },
    {
      side: "数字を受け取る側",
      items: [
        {
          h: "発言者の的中を、見られるようにしておく",
          b: "打率の見えない部屋では、積み上げた数字と、必ずうまくいくという確信とが、同じ重さで置かれる。誰の見通しがこれまでどれだけ当たってきたかを、聞く側が知っていること。これは聞く側にしか用意できない。",
        },
        {
          h: "悪い知らせを運んだ者を、罰しない",
          b: "一度でも罰すれば、次からは誰も運ばない。運ばれなくなった数字は、存在しないのと同じである。あの講堂で私たちの答申は、誤りを指摘されて退けられたのではなかった。持ってきたこと自体が、場にそぐわなかったのだ。",
        },
        {
          h: "触れてよい前提を、先に宣言しておく",
          b: "効く手はたいてい、動かせないことになっている前提の側にある。それを議題に載せてよいと言えるのは、決める側だけだ。危機のさなかに下の者が持ち出すには、あれは重すぎる。",
        },
        {
          h: "何が起きたら退くかを、始める前に言っておく",
          b: "外れうる言い方が要るのは、出す側だけではない。「三月までにこうならなければ退く」と、決める側が着手の前に置いておく。犠牲がまだ軽いうちに決めておくことだけが、唯一の手だてである。積み上がってしまえば、それは数字ではなく祀られたものに変わり、誰も動かせなくなる。",
        },
      ],
    },
  ];

  let n = 0;
  return (
    <div className="mb-8">
      {GROUPS.map((g, gi) => {
        const shown = g.items.filter(() => n++ < t);
        if (!shown.length) return null;
        return (
          <div key={g.side} className="mb-7">
            {gi === 1 && (
              <p className="mb-7" style={{
                color: P26.text, fontSize: 15, lineHeight: 2.4,
                animation: "s-rise 700ms both",
              }}>
                だが、この二つを積み上げてもまだ足りない。
                あの夏の私たちは、二つとも果たしていたからである。
                具体的な数字を出し、根拠を添えて提出した。それでも通らなかった。
                足りていなかったのは、受け取る側にしか整えられないもののほうである。
              </p>
            )}
            <div style={{ color: P26.dim, fontSize: 10, letterSpacing: "0.35em" }} className="mb-3">
              {g.side}
            </div>
            <div className="space-y-3">
              {shown.map((x, i) => (
                <div key={i} className="px-5 py-5"
                  style={{
                    background: P26.panel, borderLeft: `3px solid ${P26.cyan}`,
                    animation: "s-rise 700ms both",
                  }}>
                  <div style={{ color: P26.cyan, fontSize: 15, lineHeight: 1.7 }} className="mb-3">
                    {x.h}
                  </div>
                  <p style={{ color: P26.text, fontSize: 13, lineHeight: 2.2 }}>{x.b}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {t >= 6 && (
        <div style={{ animation: "s-rise 900ms both" }}>
          <p className="mb-6" style={{ color: P26.text, fontSize: 15, lineHeight: 2.4 }}>
            経路を通しておく、とは要するに、受け取る側の構えを整えることである。
            聞く者が、誰の見通しが当たってきたかを知っていること。悪い報せを運んだ者が損をしないこと。
            そして、何が起きたら退くかを、決める者が自分の口で先に言ってあること。
          </p>
          <p className="mb-6" style={{ color: P26.text, fontSize: 15, lineHeight: 2.4 }}>
            あの夏、数字は届いていた。届かなかったのではない。
            受け取れる者が、あの部屋にいなかっただけである。
          </p>
          <p style={{ color: P26.cyan, fontSize: 17, lineHeight: 2.4, letterSpacing: "0.05em" }}>
            平時にできることは、答えを用意しておくことではない。<br />
            答えを受け取れる人間を、平時から育てることである。
          </p>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   本編
   ========================================================================= */

/* 本編の外側で定義すること。内側に置くと再描画のたびに型が変わり、
   子（積算の再生など）が作り直されて最初から流れ直してしまう。 */
function Frame({ children }) {
  return (
    <React.Fragment>
      <style>{KEYFRAMES}</style>
      {children}
    </React.Fragment>
  );
}

const TOTAL = CHAPTERS.length;

function StoryApp() {
  const [stage, setStage] = useState("cover");
  const [p, setP] = useState(0);
  const [i, setI] = useState(0);
  const [prophecy, setProphecy] = useState(3);
  const [ledgerDone, setLedgerDone] = useState(false);
  const [ended, setEnded] = useState(false);

  const top = () => { if (typeof window !== "undefined") window.scrollTo(0, 0); };
  const next = () => {
    if (i + 1 >= TOTAL) return setEnded(true);
    setI(i + 1); top();
  };
  const nextP = () => {
    if (p + 1 >= PROLOGUE.length) { setStage("envelope"); top(); return; }
    setP(p + 1); top();
  };

  /* 前へ戻る。章の頭では序へ、序の頭では表紙へ戻す。 */
  const backP = () => {
    if (p === 0) { setStage("cover"); top(); return; }
    setP(p - 1); top();
  };
  const back = () => {
    if (i === 0) { setStage("envelope"); top(); return; }
    setI(i - 1); setLedgerDone(false); top();
  };

  if (ended) return <Frame><Colophon
    onBack={() => { setEnded(false); setI(TOTAL - 1); top(); }}
    onRestart={() => {
      setStage("cover"); setP(0); setI(0); setLedgerDone(false); setEnded(false);
    }} /></Frame>;

  if (stage === "cover") return <Frame><Cover onNext={() => { setStage("prologue"); top(); }} /></Frame>;

  if (stage === "prologue") {
    const pc = PROLOGUE[p];
    const pv =
      pc.visual === "oil" ? <OilSource /> :
      pc.visual === "reserve" ? <Reserve /> :
      pc.visual === "institute" ? <Institute /> : null;
    return (
      <Frame>
        <Chapter ch={pc} index={p} total={PROLOGUE.length} onNext={nextP} onBack={backP}>
          {pv}
        </Chapter>
      </Frame>
    );
  }

  if (stage === "envelope") {
    return (
      <Frame>
        <Envelope
          value={prophecy}
          onBack={() => { setStage("prologue"); setP(PROLOGUE.length - 1); top(); }}
          onNext={(v) => { setProphecy(v); setStage("chapters"); top(); }} />
      </Frame>
    );
  }

  const ch = CHAPTERS[i];
  const V = ch.visual;

  const inner =
    V === "ring" ? <div className="mb-8"><Ring /></div> :
    V === "ringrev" ? <div className="mb-8"><Ring reverse /></div> :
    V === "ledger" ? <div className="mb-8">
        <LedgerFall done={ledgerDone} onDone={() => setLedgerDone(true)} /></div> :
    V === "ministers" ? <MinistersInline /> :
    V === "stamp" ? <StampInline /> :
    V === "credit" ? <div className="mb-8 p-5" style={{ background: P26.panel, border: `1px solid ${P26.line}` }}>
        <CreditBar value={20} frozen submitted={6} /></div> :
    V === "fan" ? <div className="mb-8"><Fan /></div> :
    V === "soroban" ? <SorobanWork /> :
    V === "bottleneck" ? <Bottleneck /> :
    V === "hill" ? <HillClimb /> :
    V === "levers" ? <LeversInline /> :
    V === "locks" ? <LocksList /> :
    V === "shift1" ? <Shift gain="半年" /> :
    V === "shift2" ? <Shift gone gain="期間そのもの" /> :
    V === "silence" ? <Silence /> :
    V === "verdict" ? <VerdictInline prophecy={prophecy} /> :
    V === "peace" ? <PeaceTime /> : null;

  const ready = V === "ledger" ? ledgerDone : true;

  return (
    <Frame>
      <Chapter ch={ch} index={i} total={TOTAL} onNext={next} onBack={back} ready={ready}>
        {inner}
      </Chapter>
    </Frame>
  );
}

function Cover({ onNext }) {
  return (
    <div onClick={onNext} className="flex flex-col justify-center px-7"
      style={{ minHeight: "100svh", background: P41.bg, cursor: "pointer" }}>
      <div className="mx-auto w-full" style={{ maxWidth: 470 }}>
        <div style={{ color: P41.ink3, fontSize: 11, letterSpacing: "0.6em", fontFamily: "serif" }} className="mb-8">
          総力戦研究所　一九四一
        </div>
        <h1 style={{
          color: P41.ink, fontFamily: "serif", fontSize: 46, lineHeight: 1.35,
          letterSpacing: "0.12em", fontWeight: 400, animation: "s-rise 900ms both",
        }} className="mb-8">
          見えていた敗北
        </h1>
        <div style={{ height: 1, background: P41.rule, animation: "s-wipe 1100ms 500ms cubic-bezier(.2,.9,.2,1) both" }} className="mb-8" />
        <p style={{
          color: P41.ink2, fontFamily: "serif", fontSize: 18, lineHeight: 2.4,
          letterSpacing: "0.06em", animation: "s-rise 900ms 700ms both",
        }}>
          計算は、正しかった。<br />通らなかっただけだ。
        </p>
        <p className="mt-12" style={{ color: P41.ink3, fontSize: 12, lineHeight: 2.2, animation: "s-fade 900ms 1200ms both" }}>
          序章と全二十四章。読み終えるまでおよそ十六分。<br />画面のどこかに触れると進みます。
        </p>
        <button onClick={onNext} className="mt-9 px-9 py-3"
          style={{ border: `1px solid ${P41.ink}`, color: P41.ink, fontSize: 12, letterSpacing: "0.3em" }}>
          ひらく
        </button>
      </div>
    </div>
  );
}

function Envelope({ onNext, onBack, value = 3 }) {
  const [v, setV] = useState(value);
  const [moved, setMoved] = useState(false);
  return (
    <div className="flex flex-col justify-center px-7 py-12" style={{ minHeight: "100svh", background: P41.bg }}>
      <div className="mx-auto w-full" style={{ maxWidth: 470 }}>
        {onBack && (
          <button onClick={onBack} className="mb-6 py-1"
            style={{ color: P41.ink3, fontSize: 11, letterSpacing: "0.2em" }}>
            ◂ もどる
          </button>
        )}
        <div style={{ color: P41.ink3, fontSize: 11, letterSpacing: "0.5em", fontFamily: "serif" }} className="mb-6">
          封をする前に
        </div>
        <h2 style={{
          color: P41.ink, fontFamily: "serif", fontSize: 26, lineHeight: 1.7,
          letterSpacing: "0.08em", fontWeight: 400,
        }} className="mb-6">
          日本は、何年もちこたえたか
        </h2>
        <p className="mb-4" style={{ color: P41.ink2, fontSize: 15, lineHeight: 2.4, fontFamily: "serif" }}>
          一九四一年十二月、開戦。手もとの石油は八百四十万キロリットル。南方の油田を押さえれば補充はきく。ただし、運ぶには船が要る。
        </p>
        <p className="mb-10" style={{ color: P41.ink2, fontSize: 15, lineHeight: 2.4, fontFamily: "serif" }}>
          資源の面だけで見たとき、日本は何年戦いつづけられたか。勘で構わない。書かれた数字は封じて預かり、最後にお返しする。
        </p>

        <div className="text-center mb-3">
          <span style={{ color: P41.ink, fontFamily: "ui-monospace, monospace", fontSize: 54 }}>{v.toFixed(1)}</span>
          <span style={{ color: P41.ink2, fontSize: 18, fontFamily: "serif" }}> 年</span>
        </div>
        <input type="range" min="0.5" max="8" step="0.5" value={v}
          onChange={(e) => { setV(parseFloat(e.target.value)); setMoved(true); }}
          className="w-full" style={{ accentColor: P41.ink }} />
        <div className="flex justify-between mt-1" style={{ color: P41.ink3, fontSize: 10 }}>
          <span>半年</span><span>八年</span>
        </div>

        <button disabled={!moved} onClick={() => onNext(v)} className="mt-12 w-full px-8 py-4"
          style={{
            background: moved ? P41.ink : "transparent",
            border: moved ? "none" : `1px dashed ${P41.rule}`,
            color: moved ? P41.paper : P41.ink3,
            fontSize: 13, letterSpacing: "0.3em",
          }}>
          {moved ? "封をする" : "目盛りを動かしてください"}
        </button>
      </div>
    </div>
  );
}

function Colophon({ onRestart, onBack }) {
  const t = useTick(1500, 4);
  const L = [
    "退くべき事業が続けられ、燃えている現場に人が足される。数字はたいてい、すでに誰かの手もとにある。",
    "足りていないのは計算する力ではない。それを決定へつなぐ経路のほうである。",
  ];
  return (
    <div className="flex flex-col justify-center px-7 py-14" style={{ minHeight: "100svh", background: P26.bg }}>
      <div className="mx-auto w-full" style={{ maxWidth: 470 }}>
        {onBack && (
          <button onClick={onBack} className="mb-8 py-1"
            style={{ color: P26.dim, fontSize: 11, letterSpacing: "0.2em" }}>
            ◂ もどる
          </button>
        )}
        {L.slice(0, t).map((x, i) => (
          <p key={i} className="mb-6" style={{
            color: P26.text, fontSize: 16, lineHeight: 2.5, opacity: 0.92,
            animation: "s-rise 800ms both",
          }}>
            {x}
          </p>
        ))}
        {t >= 4 && (
          <div className="mt-12 pt-10" style={{ borderTop: `1px solid ${P26.line}`, animation: "s-rise 900ms both" }}>
            <p style={{ color: P26.cyan, fontSize: 22, lineHeight: 2.2, letterSpacing: "0.1em" }}>
              技術は進化した。<br />では、意思決定はどうか。
            </p>

            <div className="mt-12 pt-8" style={{ borderTop: `1px solid ${P26.line}` }}>
              <div style={{ color: P26.dim, fontSize: 10, letterSpacing: "0.35em" }} className="mb-4">
                付記
              </div>
              <p style={{ color: P26.dim, fontSize: 11, lineHeight: 2.2 }}>
                語り手は架空の人物であり、その独白と会話は創作です。総力戦研究所（内閣直轄）が一九四一年に演習を行い、
                資源の面から長期戦は成り立たないという結論を出したこと、それが政策に反映されなかったことは史実です。
                同時期に陸軍省内に置かれた秋丸機関は別の組織です。
                作中の四半期ごとの数値は本作の数理モデルが出したもので、実際の報告が示したのは年単位の予測でした。
                また、イギリスのブラケットらの功績は護送船団という方式の発明ではなく、
                船団をどの規模にすれば被害が最も減るかを統計で示したことです。
                序章に掲げた石油の輸入比率と備蓄量は、広く引かれている概数です。
              </p>
            </div>

            <button onClick={onRestart} className="mt-10 px-8 py-3"
              style={{ border: `1px solid ${P26.cyan}`, color: P26.cyan, fontSize: 12, letterSpacing: "0.3em" }}>
              はじめから
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
ReactDOM.createRoot(document.getElementById("root")).render(
  React.createElement(React.StrictMode, null, React.createElement(StoryApp))
);
