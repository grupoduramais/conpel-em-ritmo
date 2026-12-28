import { useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { BarChart3, Droplets, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { producao } from "@/data/producao";
import { FRENTES, SERIES_REFUGO, escalaRefugo, evolucaoRitmo, fmt, fmtData, fmtPct, juntar, refugoDiario, resumoFrente } from "@/lib/producao";
import { cn } from "@/lib/utils";
import { COR_SERIE, GraficoPlaceholder, Secao, TooltipCaixa } from "./base";

const eixo = { stroke: "var(--chart-axis)", fontSize: 11, tickLine: false, axisLine: false } as const;

/* ---------- 4. Barras diárias por frente ---------- */
export function GraficosDiarios() {
  return (
    <Secao id="diario" titulo="Produção diária por frente" icone={BarChart3} subtitulo="Barras = produção do dia · linha tracejada = meta diária.">
      <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <Legenda cor="var(--chart-1)">Fechado</Legenda>
        <Legenda cor="var(--chart-1)" opaca>
          Estimativa
        </Legenda>
        <span className="flex items-center gap-1.5">
          <span className="w-5 border-t-2 border-dashed border-[var(--chart-meta)]" /> Meta diária
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {FRENTES.map((f) => {
          const r = resumoFrente(producao, f);
          const dados = r.serie.map((p) => ({ data: fmtData(p.data), v: p.producao, est: p.estimativa }));
          const bruto = Math.max(r.metaDia, ...dados.map((d) => d.v ?? 0)) * 1.08;
          const passo = bruto > 100 ? 40 : 20;
          const topo = Math.ceil(bruto / passo) * passo;
          const ticks = Array.from({ length: topo / passo + 1 }, (_, i) => i * passo);
          return (
            <div key={f} className="painel-card p-4">
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="font-semibold">{f}</h3>
                <span className="text-xs text-muted-foreground">
                  meta <span className="num">{fmt(r.metaDia, 1)}</span> {r.unidade}/dia
                </span>
              </div>
              {!r.temDado ? (
                <p className="grid h-[200px] place-items-center text-sm text-muted-foreground">Nenhum lançamento no mês até agora.</p>
              ) : (
              <ClientOnly fallback={<GraficoPlaceholder altura={200} />}>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={dados} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="data" {...eixo} />
                    <YAxis {...eixo} domain={[0, topo]} ticks={ticks} tickFormatter={(v) => fmt(v, 0)} />
                    <Tooltip
                      cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                      content={({ active, payload, label }) =>
                        active && payload?.length ? (
                          <TooltipCaixa
                            titulo={String(label)}
                            linhas={[
                              {
                                nome: "Produção",
                                valor: payload[0]?.value == null ? "sem dado" : `${fmt(Number(payload[0].value), 1)} ${r.unidade}`,
                                nota: payload[0]?.payload?.est ? "(estimativa)" : undefined,
                                cor: COR_SERIE[f],
                              },
                              { nome: "Meta do dia", valor: `${fmt(r.metaDia, 1)} ${r.unidade}` },
                            ]}
                          />
                        ) : null
                      }
                    />
                    <Bar dataKey="v" radius={[6, 6, 0, 0]} maxBarSize={38}>
                      {dados.map((d, i) => (
                        <Cell key={i} fill={COR_SERIE[f]} fillOpacity={d.est ? 0.35 : 0.95} stroke={d.est ? COR_SERIE[f] : undefined} strokeDasharray={d.est ? "3 3" : undefined} />
                      ))}
                    </Bar>
                    <ReferenceLine y={r.metaDia} stroke="var(--chart-meta)" strokeOpacity={1} strokeDasharray="6 4" strokeWidth={1.5} />
                  </BarChart>
                </ResponsiveContainer>
              </ClientOnly>
              )}
            </div>
          );
        })}
      </div>
    </Secao>
  );
}

function Legenda({ cor, opaca, children }: { cor: string; opaca?: boolean; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded-sm", opaca && "border border-dashed")} style={{ background: cor, opacity: opaca ? 0.4 : 1, borderColor: cor }} />
      {children}
    </span>
  );
}

/* ---------- 5. Evolução do ritmo ---------- */
export function EvolucaoRitmo() {
  const dados = evolucaoRitmo(producao);
  const frentes = FRENTES.filter((f) => resumoFrente(producao, f).temDado);
  const semDado = FRENTES.filter((f) => !frentes.includes(f));
  return (
    <Secao id="ritmo" titulo="Acumulado ÷ ritmo da meta" icone={TrendingUp} subtitulo="Acima de 100% = adiantado em relação à meta do mês; abaixo = atrasado.">
      <div className="painel-card p-4">
        <SeriesLegenda series={frentes} />
        <ClientOnly fallback={<GraficoPlaceholder altura={280} />}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dados} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="data" {...eixo} />
              <YAxis {...eixo} domain={[40, 120]} ticks={[40, 60, 80, 90, 98, 100, 120]} tickFormatter={(v) => `${v}%`} />
              <ReferenceLine y={100} stroke="var(--chart-meta)" strokeDasharray="6 4" strokeOpacity={1} label={{ value: "100%", position: "insideTopRight", fill: "var(--muted-foreground)", fontSize: 11 }} />
              <ReferenceLine y={90} stroke="var(--bad)" strokeOpacity={0.35} strokeDasharray="2 4" />
              <Tooltip
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <TooltipCaixa
                      titulo={String(label)}
                      linhas={payload.map((p) => ({ nome: String(p.dataKey), valor: fmtPct(p.value as number), cor: COR_SERIE[String(p.dataKey)] }))}
                    />
                  ) : null
                }
              />
              {frentes.map((f) => (
                <Line key={f} dataKey={f} stroke={COR_SERIE[f]} strokeWidth={2.5} dot={{ r: 3, fill: COR_SERIE[f] }} connectNulls type="monotone" />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ClientOnly>
        <SemDadoNoMes series={semDado} />
      </div>
    </Secao>
  );
}

function SeriesLegenda({ series, ativos, alternar }: { series: readonly string[]; ativos?: Set<string>; alternar?: (s: string) => void }) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {series.map((s) => {
        const on = !ativos || ativos.has(s);
        const Tag = alternar ? "button" : "span";
        return (
          <Tag
            key={s}
            {...(alternar ? { onClick: () => alternar(s), "aria-pressed": on, type: "button" as const } : {})}
            className={cn(
              "flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs transition-opacity",
              alternar && "hover:bg-accent",
              !on && "opacity-40",
            )}
          >
            <span className="size-2 rounded-full" style={{ background: COR_SERIE[s] }} />
            {s}
          </Tag>
        );
      })}
    </div>
  );
}

function SemDadoNoMes({ series }: { series: readonly string[] }) {
  if (!series.length) return null;
  return <p className="mt-2 text-xs text-muted-foreground">Sem dado no mês: {juntar([...series])}.</p>;
}

/* ---------- 7. Refugo diário ---------- */
export function RefugoDiario() {
  const dados = refugoDiario(producao);
  const { topo, foraDaEscala, comDado, semDado } = escalaRefugo(dados);
  // Picos são desenhados no topo do eixo, com o valor real escrito ao lado.
  const desenho = dados.map((l) =>
    Object.fromEntries(Object.entries(l).map(([k, v]) => [k, typeof v === "number" ? Math.min(v, topo) : v])),
  );
  const real = (data: unknown, serie: unknown) => dados.find((l) => l["data"] === data)?.[String(serie)];
  const [ativos, setAtivos] = useState(() => new Set<string>(SERIES_REFUGO));
  const alternar = (s: string) =>
    setAtivos((prev) => {
      const n = new Set(prev);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n;
    });
  return (
    <Secao id="refugo" titulo="Refugo diário (%)" icone={Droplets} subtitulo="Base da campanha interna contra o desperdício. Toque nos nomes para mostrar ou ocultar. Pontos soltos = dias sem dado nos vizinhos.">
      <div className="painel-card p-4">
        <SeriesLegenda series={comDado} ativos={ativos} alternar={alternar} />
        <ClientOnly fallback={<GraficoPlaceholder altura={280} />}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={desenho} margin={{ top: 18, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="data" {...eixo} />
              <YAxis {...eixo} domain={[0, topo]} ticks={Array.from({ length: topo + 1 }, (_, i) => i)} tickFormatter={(v) => `${fmt(v, 0)}%`} />
              <Tooltip
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <TooltipCaixa
                      titulo={String(label)}
                      linhas={payload
                        .filter((p) => p.value != null)
                        .map((p) => ({ nome: String(p.dataKey), v: Number(real(label, p.dataKey)) }))
                        .sort((a, b) => b.v - a.v)
                        .map(({ nome, v }) => ({ nome, valor: fmtPct(v, 2), cor: COR_SERIE[nome] }))}
                    />
                  ) : null
                }
              />
              {comDado.filter((s) => ativos.has(s)).map((s) => (
                <Line key={s} dataKey={s} stroke={COR_SERIE[s]} strokeWidth={2} dot={{ r: 3.5, fill: COR_SERIE[s], strokeWidth: 0 }} activeDot={{ r: 5 }} connectNulls={false} />
              ))}
              {foraDaEscala
                .filter((p) => ativos.has(p.serie))
                .map((p) => (
                  <ReferenceDot
                    key={`${p.serie}-${p.data}`}
                    x={p.data}
                    y={topo}
                    r={5}
                    fill="var(--card-solid)"
                    stroke={COR_SERIE[p.serie]}
                    strokeWidth={2}
                    label={{ value: `↑ ${fmtPct(p.valor)}`, position: "right", fill: "var(--foreground)", fontSize: 11 }}
                  />
                ))}
            </LineChart>
          </ResponsiveContainer>
        </ClientOnly>
        {foraDaEscala.length > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            Fora da escala: {juntar(foraDaEscala.map((p) => `${p.serie} ${fmtPct(p.valor)} em ${p.data}`))}.
          </p>
        )}
        <SemDadoNoMes series={semDado} />
      </div>
    </Secao>
  );
}
