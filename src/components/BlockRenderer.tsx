import { useState, ReactNode } from "react";
import { Check, Copy, Lightbulb, TriangleAlert, Info, XCircle, TerminalSquare } from "lucide-react";
import type { Block } from "../data/types";

/* ---------------- tiny Java-aware highlighter ---------------- */
const TOKEN_RE =
  /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*")|(@[A-Za-z_][\w]*)|\b(public|private|protected|class|interface|enum|extends|implements|return|new|void|static|final|abstract|import|package|if|else|for|while|do|switch|case|default|break|continue|this|super|null|true|false|throws?|try|catch|finally|instanceof|var|record|synchronized|volatile|transient)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b(\d[\d_]*(?:\.\d+)?[fLdD]?)\b/g;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const re = new RegExp(TOKEN_RE.source, "g");
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) out.push(<span key={k++} className="tok-plain">{code.slice(last, m.index)}</span>);
    const [full, com, bcom, str, ann, kw, type, num] = m;
    let cls = "tok-plain";
    if (com || bcom) cls = "tok-com";
    else if (str) cls = "tok-str";
    else if (ann) cls = "tok-ann";
    else if (kw) cls = "tok-kw";
    else if (type) cls = "tok-type";
    else if (num) cls = "tok-num";
    out.push(<span key={k++} className={cls}>{full}</span>);
    last = m.index + full.length;
  }
  if (last < code.length) out.push(<span key={k++} className="tok-plain">{code.slice(last)}</span>);
  return out;
}

/* ---------------- code block ---------------- */
export function CodeBlock({ code, title }: { code: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="code-shell rounded-xl overflow-hidden my-5 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-spring-500/10 bg-black/30">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex gap-1.5 shrink-0">
            <i className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/80" />
            <i className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/80" />
            <i className="w-2.5 h-2.5 rounded-full bg-[#28c840]/80" />
          </span>
          <span className="font-mono text-[11px] text-[#7d957f] truncate ml-1">
            {title ?? "snippet.java"}
          </span>
        </div>
        <button
          onClick={copy}
          className="shrink-0 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[#7d957f] hover:text-spring-300 transition-colors"
        >
          {copied ? <Check size={13} className="text-spring-400" /> : <Copy size={13} />}
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto"><code>{highlight(code)}</code></pre>
    </div>
  );
}

/* ---------------- callout ---------------- */
const CALLOUT_STYLE = {
  tip: { icon: Lightbulb, ring: "border-spring-500/30", bg: "bg-spring-500/[0.07]", fg: "text-spring-300", label: "TIP" },
  warn: { icon: TriangleAlert, ring: "border-amber-500/30", bg: "bg-amber-500/[0.07]", fg: "text-amber-300", label: "WARNING" },
  info: { icon: Info, ring: "border-sky-500/30", bg: "bg-sky-500/[0.07]", fg: "text-sky-300", label: "NOTE" },
  mistake: { icon: XCircle, ring: "border-rose-500/30", bg: "bg-rose-500/[0.07]", fg: "text-rose-300", label: "COMMON MISTAKE" },
} as const;

export function Callout({ variant, title, text }: { variant: keyof typeof CALLOUT_STYLE; title?: string; text: string }) {
  const s = CALLOUT_STYLE[variant];
  const Icon = s.icon;
  return (
    <div className={`rounded-xl border ${s.ring} ${s.bg} p-4 my-5 flex gap-3.5`}>
      <div className={`shrink-0 mt-0.5 ${s.fg}`}><Icon size={18} /></div>
      <div>
        <div className={`font-mono text-[10px] tracking-[0.2em] font-semibold ${s.fg} mb-1`}>
          {s.label}{title ? ` · ${title}` : ""}
        </div>
        <p className="text-[13.5px] leading-relaxed text-[#c9d8c4]">{text}</p>
      </div>
    </div>
  );
}

/* ---------------- master block renderer ---------------- */
export function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case "intro":
      return (
        <p className="text-[15.5px] md:text-[16.5px] leading-[1.85] text-[#d7e6d2] border-l-2 border-spring-500/60 pl-4 md:pl-5 my-6">
          {block.text}
        </p>
      );
    case "heading":
      return (
        <h3 className="font-display text-[19px] md:text-[22px] font-semibold text-[#eef7e8] mt-10 mb-2 flex items-center gap-3">
          <span className="w-6 h-px bg-spring-500/70" />
          {block.text}
        </h3>
      );
    case "text":
      return <p className="text-[14.5px] leading-[1.85] text-[#b9cbb4] my-4">{block.text}</p>;
    case "code":
      return <CodeBlock code={block.code} title={block.title} />;
    case "list":
      return (
        <div className="my-5">
          {block.title && <div className="font-mono text-[10px] tracking-[0.2em] text-spring-400 mb-2.5 uppercase">{block.title}</div>}
          <ul className="space-y-2.5">
            {block.items.map((it, i) => (
              <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-[#c3d4bd]">
                <span className="font-mono text-spring-500 text-[12px] mt-0.5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "callout":
      return <Callout variant={block.variant} title={block.title} text={block.text} />;
    case "diagram":
      return (
        <div className="rounded-xl border border-spring-500/15 bg-black/40 my-5 overflow-hidden">
          {block.title && (
            <div className="px-4 py-2 border-b border-spring-500/10 bg-black/40 flex items-center gap-2">
              <TerminalSquare size={13} className="text-spring-500" />
              <span className="font-mono text-[10.5px] tracking-[0.18em] text-spring-400 uppercase">{block.title}</span>
            </div>
          )}
          <div className="diagram p-4 md:p-5">{block.code}</div>
        </div>
      );
    case "points":
      return (
        <div className="my-5 space-y-2.5">
          {block.title && <div className="font-mono text-[10px] tracking-[0.2em] text-spring-400 mb-1 uppercase">{block.title}</div>}
          {block.points.map((p, i) => (
            <div key={i} className="rounded-lg border border-white/[0.06] bg-white/[0.025] p-3.5 hover:border-spring-500/25 transition-colors">
              <div className="font-mono text-[12px] text-spring-300 font-semibold mb-1">{p.label}</div>
              <p className="text-[13px] leading-relaxed text-[#b0c3ab]">{p.text}</p>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}
