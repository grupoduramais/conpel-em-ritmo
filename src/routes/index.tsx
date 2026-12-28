import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { LogoConpel } from "@/components/marca";
import padraoConpel from "@/assets/padrao-conpel.webp";
import { fraseDoDia } from "@/data/frases";
import { producao } from "@/data/producao";
import {
  FRENTES,
  diasNoMes,
  refugoDiario,
  diaDe,
  diaSemana,
  fmt,
  fmtData,
  fmtPct,
  hojeDe,
  resumoFrente,
} from "@/lib/producao";
import { cn } from "@/lib/utils";
import { SEM_DADO, STATUS, Secao } from "@/components/painel/base";
import { FrenteCard } from "@/components/painel/frente-card";
import { ResumoDia } from "@/components/painel/resumo-dia";
import { EvolucaoRitmo, GraficosDiarios, RefugoDiario } from "@/components/painel/graficos";
import { Impressoras } from "@/components/painel/impressoras";
import {
  LeituraExecutiva,
  MetasSemAcompanhamento,
  NotasFontes,
  PontosAtencao,
  RecordesExpedicao,
} from "@/components/painel/textos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `Produção Conpel · ${producao.rotulo_mes}` },
      {
        name: "description",
        content: "Painel executivo de produção da Conpel. Uso restrito dos líderes.",
      },
      { property: "og:title", content: `Produção Conpel · ${producao.rotulo_mes}` },
      {
        property: "og:description",
        content: "Painel executivo de produção. Uso restrito dos líderes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
  component: Painel,
});

const NAV = [
  ["frentes", "Frentes"],
  ["dia", "Dia"],
  ["diario", "Diário"],
  ["ritmo", "Ritmo"],
  ["impressoras", "Impressoras"],
  ["refugo", "Refugo"],
  ["leitura", "Leitura"],
  ["atencao", "Atenção"],
  ["recordes", "Recordes"],
  ["expedicao", "Expedição"],
  ["metas", "Metas"],
  ["notas", "Notas"],
] as const;

/** Seções que só aparecem quando o mês tem dados para elas. */
const temMaquinas = producao.maquinas.length > 0;
const temRefugo = refugoDiario(producao).some((l) => Object.entries(l).some(([k, v]) => k !== "data" && v != null));
const temExpedicao = producao.expedicao.length > 0;
const temMetasProduto = producao.metas.some((m) => !m.acompanhado);
const OCULTAS = new Set<string>([
  ...(temMaquinas ? [] : ["impressoras"]),
  ...(temRefugo ? [] : ["refugo"]),
  ...(temExpedicao ? [] : ["expedicao"]),
  ...(temMetasProduto ? [] : ["metas"]),
]);

function Painel() {
  const hoje = hojeDe(producao);
  const resumos = FRENTES.map((f) => resumoFrente(producao, f));

  return (
    <div className="min-h-screen overflow-x-clip">
      <div className="relative isolate overflow-hidden bg-linear-to-br from-header via-header to-header-deep text-header-foreground">
        {/* Padrão oficial Conpel (Guia de Marca) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-repeat"
          style={{
            backgroundImage: `url(${padraoConpel})`,
            backgroundSize: "1429px auto",
            backgroundPosition: "center top",
          }}
        />
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-header-beige px-3 py-1 text-xs font-bold uppercase tracking-wider text-header">
              <Lock className="size-3.5" /> Uso restrito · Líderes
            </div>
            <p className="text-xs text-header-muted sm:text-sm">Grupo DuraMais · Paraíba</p>
          </div>

          <header className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <LogoConpel className="h-14 w-auto shrink-0 text-white sm:h-16" />
              <div className="h-12 w-px bg-header-beige/30 sm:h-14" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-header-muted sm:text-sm">
                  Painel executivo de produção
                </p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  {producao.rotulo_mes}
                </h1>
              </div>
            </div>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
              <FraseDoDia />
              <div className="flex shrink-0 items-center gap-4 self-start rounded-2xl border border-header-beige/25 bg-header-beige/10 px-4 py-3 backdrop-blur-sm md:self-auto">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-header-muted">
                    Dados até
                  </div>
                  <div className="num text-xl font-bold text-white">
                    {fmtData(hoje)}{" "}
                    <span className="font-sans text-sm font-normal text-header-muted">
                      {diaSemana(hoje)}
                    </span>
                  </div>
                </div>
                <div className="h-10 w-px bg-header-beige/30" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-header-muted">
                    Dia do mês
                  </div>
                  <div className="num text-xl font-bold text-white">
                    {diaDe(hoje)}
                    <span className="text-sm text-header-muted">/{diasNoMes(producao)}</span>
                  </div>
                </div>
              </div>
            </div>
          </header>
        </div>
      </div>

      <div className="relative mx-auto -mt-16 max-w-7xl px-4 sm:px-6">
        <section aria-label="Resumo executivo do mês" className="painel-card p-4 sm:p-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="whitespace-nowrap text-sm font-bold uppercase tracking-wider text-primary">
              Resumo do mês
            </h2>
            <span className="text-right text-xs text-muted-foreground">% da meta já alcançado</span>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {resumos.map((r) => {
              const s = r.status ? STATUS[r.status] : SEM_DADO;
              return (
                <a
                  key={r.frente}
                  href="#frentes"
                  className={cn(
                    "flex flex-col gap-2 rounded-xl border-l-4 p-3 transition-colors hover:brightness-[0.98] sm:p-4",
                    s.soft,
                    s.border,
                  )}
                >
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                    <span className="text-sm font-bold text-primary sm:text-base">{r.frente}</span>
                    <span
                      className={cn(
                        "num whitespace-nowrap text-[11px] font-semibold sm:text-xs",
                        s.text,
                      )}
                      title="Ritmo da meta: acumulado ÷ o que deveria ter sido produzido até o último dia lançado"
                    >
                      {r.temDado ? `ritmo ${fmtPct(r.pctRitmo)}` : "sem dado no mês"}
                    </span>
                  </div>
                  <div className={cn("num text-3xl font-bold leading-none sm:text-4xl", s.text)}>
                    {r.temDado ? fmtPct(r.pctMes) : "—"}
                  </div>
                  {r.temDado && r.diasSemDado > 0 && (
                    <div className="text-[11px] font-medium leading-tight text-warn-ink sm:text-xs">
                      {r.diasSemDado === 1 ? "1 dia" : `${r.diasSemDado} dias`} sem lançamento
                    </div>
                  )}
                  <div className="relative h-1.5 rounded-full bg-white/70" aria-hidden>
                    <div
                      className={cn("h-full rounded-full", s.bg)}
                      style={{ width: `${Math.min(100, r.pctMes)}%` }}
                    />
                    <div
                      className="absolute -top-0.5 h-2.5 w-0.5 rounded bg-foreground"
                      style={{ left: `${Math.min(100, r.marcadorPct)}%` }}
                    />
                  </div>
                  <dl className="grid grid-cols-2 gap-x-2 text-xs sm:text-sm">
                    <dt className="text-muted-foreground">Meta</dt>
                    <dt className="text-muted-foreground">Alcançado</dt>
                    <dd className="num font-semibold">
                      {fmt(r.metaMes, 0)} <Unidade u={r.unidade} />
                    </dd>
                    <dd className="num font-semibold">
                      {r.temDado ? fmt(r.acumulado, 1) : "—"} <Unidade u={r.unidade} />
                    </dd>
                  </dl>
                </a>
              );
            })}
          </div>
        </section>
      </div>

      <nav className="sticky top-0 z-20 mt-5 border-y border-border bg-background/85 backdrop-blur-md">
        <div className="scrollbar-none mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
          {NAV.filter(([id]) => !OCULTAS.has(id)).map(([id, rotulo]) => (
            <a
              key={id}
              href={`#${id}`}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {rotulo}
            </a>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6">
        <Secao
          id="frentes"
          titulo="Frentes de produção"
          subtitulo="Percentual do ritmo da meta, progresso do mês e o que falta por dia. A marca escura na barra indica onde a frente deveria estar hoje."
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {resumos.map((r) => (
              <FrenteCard key={r.frente} r={r} />
            ))}
          </div>
        </Secao>
        <ResumoDia />
        <GraficosDiarios />
        <EvolucaoRitmo />
        {temMaquinas && <Impressoras />}
        {temRefugo && <RefugoDiario />}
        <LeituraExecutiva />
        <PontosAtencao />
        <RecordesExpedicao />
        {temMetasProduto && <MetasSemAcompanhamento />}
        <NotasFontes />
      </main>
    </div>
  );
}

/** Unidade compacta no celular ("mil sacos" vira "mil"). */
function Unidade({ u }: { u: string }) {
  const [curta, resto] = u === "mil sacos" ? ["mil", " sacos"] : [u, ""];
  return (
    <span className="text-[11px] font-normal text-muted-foreground">
      {curta}
      {resto && <span className="hidden sm:inline">{resto}</span>}
    </span>
  );
}

/** Frase motivacional do dia (muda à meia-noite de João Pessoa). */
function FraseDoDia() {
  const f = fraseDoDia();
  return (
    <figure className="max-w-md border-l-2 border-header-beige/40 pl-3 md:max-w-sm lg:max-w-md">
      <blockquote
        className="text-sm italic leading-snug text-header-foreground/90"
        suppressHydrationWarning
      >
        “{f.texto}”
      </blockquote>
      <figcaption className="mt-1 text-xs font-medium text-header-muted" suppressHydrationWarning>
        — {f.autor}
      </figcaption>
    </figure>
  );
}
