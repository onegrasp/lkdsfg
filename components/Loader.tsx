"use client";
import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const DURATION = 3.4;
const ease = [0.16, 1, 0.3, 1] as const;
const BLUE = "#1f4bff", ORANGE = "#ff4a1c", YELLOW = "#ffd400", INK = "#0a0a0b";

// Fixed values so server and browser render the same markup.
const streaks = Array.from({ length: 18 }, (_, i) => ({
  top: (i * 37) % 100, width: 14 + ((i * 13) % 30), height: i % 3 === 0 ? 8 : 3,
  delay: ((i * 7) % 11) / 10, color: [BLUE, ORANGE, YELLOW, INK][i % 4],
}));

function Word({ text, delay, from, className }: { text: string; delay: number; from: number; className: string }) {
  return (
    <span aria-hidden className={`flex justify-center overflow-hidden px-4 pt-3 ${className}`}>
      {text.split("").map((c, i) => (
        <motion.span key={i} className="inline-block"
          initial={{ y: `${from * 120}%`, rotate: from * 18, skewX: -24 }}
          animate={{ y: "0%", rotate: 0, skewX: 0 }}
          transition={{ delay: delay + i * 0.055, duration: 0.8, ease }}>
          {c}
        </motion.span>
      ))}
    </span>
  );
}

export default function Loader({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const [pct, setPct] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const seconds = reduced ? 1 : DURATION;
    const counter = animate(0, 100, { duration: seconds, ease: "easeInOut", onUpdate: (v) => setPct(Math.round(v)) });
    const t = setTimeout(() => done.current(), seconds * 1000 + 250);
    document.body.style.overflow = "hidden";
    return () => { counter.stop(); clearTimeout(t); document.body.style.overflow = ""; };
  }, [reduced]);

  return (
    <motion.div className="fixed inset-0 z-50" exit={{ opacity: 1, transition: { duration: 1.1 } }}>
      {/* Colour bands that sweep away on exit */}
      {[YELLOW, ORANGE, BLUE].map((c, i) => (
        <motion.div key={c} aria-hidden className="absolute inset-0" style={{ background: c }}
          exit={{ x: "-130%", skewX: -14 }} transition={{ delay: 0.32 - i * 0.12, duration: 0.7, ease: [0.76, 0, 0.24, 1] }} />
      ))}

      <motion.div className="absolute inset-0 overflow-hidden bg-[#fffaf0] text-[#0a0a0b]"
        exit={{ x: "-130%", skewX: -14 }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}>

        {/* Sunburst */}
        <motion.div aria-hidden className="absolute top-1/2 left-1/2 size-[180vmax] -translate-x-1/2 -translate-y-1/2">
          <motion.div className="size-full opacity-30 [mask-image:radial-gradient(closest-side,black,transparent)]"
            style={{ background: `repeating-conic-gradient(${YELLOW} 0 6deg, transparent 6deg 15deg)` }}
            animate={{ rotate: 60 }} transition={{ duration: DURATION + 1, ease: "linear" }} />
        </motion.div>

        {/* Speed streaks */}
        {!reduced && streaks.map((s, i) => (
          <motion.span key={i} aria-hidden className="absolute left-0 rounded-full"
            style={{ top: `${s.top}%`, width: `${s.width}vw`, height: s.height, background: s.color }}
            initial={{ x: "-50vw" }} animate={{ x: "130vw" }}
            transition={{ delay: s.delay, duration: 0.9, repeat: Infinity, repeatDelay: 0.3, ease: "easeIn" }} />
        ))}

        {/* Track rings drawing themselves */}
        <svg aria-hidden viewBox="0 0 600 600" className="absolute top-1/2 left-1/2 size-[110vmin] -translate-x-1/2 -translate-y-1/2 -rotate-90" fill="none">
          {[[280, BLUE, 6], [255, ORANGE, 14], [228, INK, 2]].map(([r, c, w], i) => (
            <motion.circle key={i} cx="300" cy="300" r={r} stroke={c as string} strokeWidth={w}
              initial={{ pathLength: 0, rotate: i * 110 }} animate={{ pathLength: [0, 0.75, 0.35, 1], rotate: i * 110 + (i % 2 ? -200 : 240) }}
              transition={{ duration: DURATION, ease: "easeInOut" }} />
          ))}
        </svg>

        {/* Bouncing ball */}
        <motion.div aria-hidden className="absolute top-[12%] size-16 rounded-full border-4 border-[#0a0a0b] md:size-24"
          style={{ background: ORANGE }}
          initial={{ left: "-15%" }} animate={{ left: "110%", y: [0, 180, 20, 150, 40], rotate: 900 }}
          transition={{ duration: DURATION, ease: "linear" }} />

        <div className="relative flex h-full flex-col items-center justify-center">
          <motion.p initial={{ opacity: 0, letterSpacing: "1.2em" }} animate={{ opacity: 1, letterSpacing: "0.45em" }} transition={{ duration: 1 }}
            className="mb-2 text-xs font-bold uppercase md:text-sm">KORVA presents</motion.p>

          <h2 aria-label="Surendra Bantupalli" className="text-center leading-[1.02] text-[min(19vw,27vh)]">
            <Word text="SURENDRA" delay={0.35} from={1} className="text-[#0a0a0b] [text-shadow:0.04em_0.04em_0_#ffd400]" />
            <Word text="BANTUPALLI" delay={0.85} from={-1} className="text-[#ff4a1c] [text-shadow:0.04em_0.04em_0_#1f4bff]" />
          </h2>

          <motion.span aria-hidden className="mt-4 block h-3 w-[70vw] max-w-3xl origin-left -skew-x-[30deg]"
            style={{ background: `linear-gradient(90deg, ${BLUE}, ${ORANGE}, ${YELLOW})` }}
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.6, duration: 0.8, ease }} />
        </div>

        <span aria-hidden className="display absolute bottom-3 left-5 text-7xl tabular-nums md:text-9xl" style={{ color: BLUE }}>{pct}</span>
        <span role="progressbar" aria-label="Loading" aria-valuenow={pct} className="absolute bottom-0 left-0 h-2" style={{ width: `${pct}%`, background: ORANGE }} />
        <button onClick={() => done.current()} className="absolute right-5 bottom-6 border-2 border-[#0a0a0b] px-5 py-2 text-xs font-bold tracking-widest uppercase hover:bg-[#0a0a0b] hover:text-white">Skip intro</button>
      </motion.div>
    </motion.div>
  );
}
