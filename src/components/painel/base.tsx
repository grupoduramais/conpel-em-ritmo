import type { ReactNode } from "react";
import { Printer, ScrollText, ShoppingBag, Waves, type LucideIcon } from "lucide-react";
import fotoMapel from "@/assets/frentes/mapel.webp";
import fotoOnduladeira from "@/assets/frentes/onduladeira.webp";
import fotoImpressoras from "@/assets/frentes/impressoras.webp";
import fotoFasa from "@/assets/frentes/fasa.webp";
import type { FrentePrincipal } from "@/data/producao";
import type { Status } from "@/lib/producao";
import { cn } from "@/lib/utils";

export const STATUS: Record<Status, { texto: string; text: string; bg: string; soft: string; border: string; label: string }> = {
  verde: { texto: "No ritmo", text: "text-ok-ink", bg: "bg-ok", soft: "bg-ok-soft", border: "border-ok/40", label: "≥ 98%" },
  amarelo: { texto: "Atenção", text: "text-warn-ink", bg: "bg-warn", soft: "bg-warn-soft", border: "border-warn/40", label: "90–98%" },
  vermelho: { texto: "Abaixo", text: "text-bad-ink", bg: "bg-bad", soft: "bg-bad-soft", border: "border-bad/40", label: "< 90%" },
};

/** Frente sem nenhum lançamento no mês: cor neutra, sem semáforo. */
export const SEM_DADO = { texto: "Sem dado", text: "text-neutral", bg: "bg-neutral", soft: "bg-neutral-soft", border: "border-neutral/40" };

/** Foto pequena de cada frente (acervo Conpel, Google Drive "CONPEL - FOTOS"). */
export const FOTO_FRENTE: Record<FrentePrincipal, string> = {
  MAPEL: fotoMapel,
  Onduladeira: fotoOnduladeira,
  Impressoras: fotoImpressoras,
  FASA: fotoFasa,
};

/** Miniatura redonda da frente, no lugar do ícone. */
export function FotoFrente({ frente, className }: { frente: FrentePrincipal; className?: string }) {
  return (
    <img
      src={FOTO_FRENTE[frente]}
      alt={frente}
      width={96}
      height={96}
      loading="lazy"
      decoding="async"
      className={cn("shrink-0 rounded-xl object-cover ring-1 ring-border", className)}
    />
  );
}

export const ICONE_FRENTE: Record<FrentePrincipal, LucideIcon> = {
  MAPEL: ScrollText,
  Onduladeira: Waves,
  Impressoras: Printer,
  FASA: ShoppingBag,
};

export const COR_SERIE: Record<string, string> = {
  MAPEL: "var(--chart-1)",
  Onduladeira: "var(--chart-2)",
  Impressoras: "var(--chart-3)",
  FASA: "var(--chart-4)",
  Titan: "var(--chart-5)",
  Toprint: "var(--chart-6)",
  Tomasoni: "var(--chart-3)",
  "Hua Yu": "var(--chart-7)",
  Emba: "var(--chart-4)",
};

export function StatusPill({ status, className }: { status: Status | null; className?: string }) {
  if (!status) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-neutral-soft px-2.5 py-1 text-xs font-semibold text-neutral", className)}>
        <span className="size-2 rounded-full bg-neutral" /> Sem dado
      </span>
    );
  }
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", s.soft, s.text, className)}>
      <span className={cn("size-2 rounded-full", s.bg)} /> {s.texto}
    </span>
  );
}

export function Secao({
  id,
  titulo,
  subtitulo,
  icone: Icone,
  children,
  acoes,
}: {
  id: string;
  titulo: string;
  subtitulo?: ReactNode;
  icone?: LucideIcon;
  children: ReactNode;
  acoes?: ReactNode;
}) {
  return (
    <section id={id} className="min-w-0 scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-primary sm:text-xl">
            {Icone && <Icone className="size-5 text-primary" />}
            {titulo}
          </h2>
          {subtitulo && <p className="mt-1 text-sm text-muted-foreground">{subtitulo}</p>}
        </div>
        {acoes}
      </div>
      {children}
    </section>
  );
}

/** Barra de progresso do mês com marcador de onde deveria estar hoje. */
export function BarraMes({ pctMes, marcadorPct, status }: { pctMes: number; marcadorPct: number; status: Status | null }) {
  return (
    <div className="relative">
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", (status ? STATUS[status] : SEM_DADO).bg)} style={{ width: `${Math.min(pctMes, 100)}%` }} />
      </div>
      <div
        className="absolute -top-1 h-4.5 w-0.5 rounded-full bg-foreground"
        style={{ left: `calc(${Math.min(marcadorPct, 100)}% - 1px)` }}
        aria-label="Onde deveria estar hoje"
      />
    </div>
  );
}

/** Mini-gráfico dos dias (pontos vazados = estimativa). */
export function Sparkline({
  valores,
  referencia,
  cor,
}: {
  valores: { v: number | null; estimativa: boolean }[];
  referencia: number;
  cor: string;
}) {
  const W = 220;
  const H = 48;
  const P = 5;
  const nums = valores.map((x) => x.v).filter((v): v is number => v != null);
  const min = Math.min(referencia, ...nums) * 0.9;
  const max = Math.max(referencia, ...nums) * 1.05;
  const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(valores.length - 1, 1);
  const y = (v: number) => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P);
  const pts = valores.map((p, i) => (p.v != null ? { x: x(i), y: y(p.v), e: p.estimativa } : null));
  const path = pts.reduce((acc, p, i) => {
    if (!p) return acc;
    const prev = pts[i - 1];
    return acc + `${prev ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)} `;
  }, "");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-12 w-full" preserveAspectRatio="none" aria-hidden>
      <line x1={P} x2={W - P} y1={y(referencia)} y2={y(referencia)} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeWidth={1} opacity={0.6} />
      <path d={path} fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {pts.map((p, i) =>
        p ? (
          <circle key={i} cx={p.x} cy={p.y} r={2.6} fill={p.e ? "var(--card-solid)" : cor} stroke={cor} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        ) : null,
      )}
    </svg>
  );
}

export function TooltipCaixa({ titulo, linhas }: { titulo: string; linhas: { nome: string; valor: string; cor?: string | undefined; nota?: string | undefined }[] }) {
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-card">
      <div className="mb-1 font-semibold text-foreground">{titulo}</div>
      {linhas.map((l) => (
        <div key={l.nome} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            {l.cor && <span className="size-2 rounded-full" style={{ background: l.cor }} />}
            {l.nome}
          </span>
          <span className="num font-semibold text-foreground">
            {l.valor}
            {l.nota && <span className="ml-1 font-sans font-normal text-muted-foreground">{l.nota}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

export function GraficoPlaceholder({ altura }: { altura: number }) {
  return <div className="w-full animate-pulse rounded-lg bg-muted/40" style={{ height: altura }} />;
}
