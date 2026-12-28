import { AlertTriangle, BookOpenText, ClipboardList, EyeOff, Scale, Trophy } from "lucide-react";
import { producao, type Prioridade } from "@/data/producao";
import { analisePorPeriodo, diferencaPct, fmt, fmtData, fmtPct } from "@/lib/producao";
import { cn } from "@/lib/utils";
import { Secao } from "./base";

/* ---------- 8. Leitura executiva ---------- */
export function LeituraExecutiva() {
  const grupos = analisePorPeriodo(producao.analise);
  return (
    <Secao id="leitura" titulo="Leitura executiva" icone={BookOpenText} subtitulo="O que os números mostram e o que isso pede da gestão. Mais recente primeiro.">
      <div className="space-y-6">
        {grupos.map((g) => (
          <div key={g.periodo}>
            <div className="mb-2 inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{g.periodo}</div>
            <div className="painel-card divide-y divide-border overflow-hidden">
              <div className="hidden grid-cols-[1fr_2fr_2fr] gap-4 bg-muted/40 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:grid">
                <span>Tema</span>
                <span>O que os números mostram</span>
                <span>Implicação para a gestão</span>
              </div>
              {g.itens.map((a) => (
                <div key={a.tema} className="grid gap-2 px-5 py-4 md:grid-cols-[1fr_2fr_2fr] md:gap-4">
                  <div className="font-semibold">{a.tema}</div>
                  <p className="text-sm text-muted-foreground">{a.leitura}</p>
                  <p className="text-sm">
                    <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-primary md:hidden">Implicação ·</span>
                    {a.implicacao}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Secao>
  );
}

/* ---------- 9. Pontos de atenção ---------- */
const PRIORIDADE: Record<Prioridade, string> = {
  Alta: "bg-bad-soft text-bad-ink border-bad/40",
  Média: "bg-warn-soft text-warn-ink border-warn/40",
  Baixa: "bg-neutral-soft text-neutral border-neutral/40",
};

export function PontosAtencao() {
  const alertas = [...producao.alertas].sort((a, b) => a.ordem - b.ordem);
  const contagem = (p: Prioridade) => alertas.filter((a) => a.prioridade === p).length;
  return (
    <Secao
      id="atencao"
      titulo="Pontos de atenção"
      icone={AlertTriangle}
      acoes={
        <div className="flex gap-2 text-xs">
          {(["Alta", "Média", "Baixa"] as const).map((p) => (
            <span key={p} className={cn("rounded-full border px-2.5 py-1 font-semibold", PRIORIDADE[p])}>
              {contagem(p)} {p}
            </span>
          ))}
        </div>
      }
    >
      <ol className="grid gap-3 lg:grid-cols-2">
        {alertas.map((a) => (
          <li key={a.ordem} className="painel-card flex gap-4 p-4">
            <span className="num mt-0.5 text-sm font-bold text-muted-foreground">{String(a.ordem).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide", PRIORIDADE[a.prioridade])}>{a.prioridade}</span>
                <h3 className="font-semibold">{a.tema}</h3>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Onde: <span className="text-foreground">{a.onde}</span>
              </p>
              <p className="mt-2 text-sm">{a.situacao}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Responsável: <span className="font-semibold text-foreground">{a.responsavel}</span>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Secao>
  );
}

/* ---------- 10. Recordes e Expedição ---------- */
export function RecordesExpedicao() {
  return (
    <div className={cn("grid gap-8", producao.expedicao.length > 0 && "lg:grid-cols-2")}>
      <Secao id="recordes" titulo="Recordes recentes" icone={Trophy}>
        <div className="grid gap-3">
          {producao.recordes.map((r) => {
            const ganho = r.anterior ? ((r.valor - r.anterior) / r.anterior) * 100 : null;
            return (
              <article key={`${r.indicador}-${r.data}`} className="painel-card flex items-center gap-4 p-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-warn-soft">
                  <Trophy className="size-5 text-warn-ink" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-muted-foreground">
                    {r.indicador} · {fmtData(r.data)}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="num text-2xl font-extrabold">{fmt(r.valor, 1)}</span>
                    <span className="text-xs text-muted-foreground">{r.unidade}</span>
                    {ganho != null && <span className="num text-xs font-semibold text-ok-ink">+{fmtPct(ganho)}</span>}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {r.anterior == null ? "recorde do mês" : <>anterior: <span className="num">{fmt(r.anterior, 1)}</span> em {fmtData(r.anterior_data ?? "")}</>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Secao>

      {producao.expedicao.length > 0 && (
      <Secao id="expedicao" titulo="Expedição" icone={Scale} subtitulo="Balança × nota fiscal. Diferença ≥ 5% em vermelho.">
        <div className="painel-card overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3 text-left font-semibold">Produto</th>
                <th className="px-4 py-3 text-right font-semibold">Balança</th>
                <th className="px-4 py-3 text-right font-semibold">Nota fiscal</th>
                <th className="px-4 py-3 text-right font-semibold">Diferença</th>
              </tr>
            </thead>
            <tbody>
              {producao.expedicao.map((e) => {
                const pct = diferencaPct(e.balanca, e.diferenca);
                const alerta = Math.abs(pct) >= 5;
                return (
                  <tr key={e.produto} className={cn("border-b border-border last:border-0", alerta && "bg-bad-soft")}>
                    <td className="px-4 py-3 font-semibold">
                      {e.produto}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">{e.unidade}</span>
                    </td>
                    <td className="num px-4 py-3 text-right">{fmt(e.balanca, 1)}</td>
                    <td className="num px-4 py-3 text-right">{fmt(e.nota_fiscal, 1)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className={cn("num font-bold", alerta ? "text-bad" : "text-foreground")}>
                        {pct > 0 ? "+" : ""}
                        {fmtPct(pct)}
                      </div>
                      <div className="num text-[11px] text-muted-foreground">
                        {e.diferenca > 0 ? "+" : ""}
                        {fmt(e.diferenca, 1)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Diferença % calculada sobre o peso da balança.</p>
      </Secao>
      )}
    </div>
  );
}

/* ---------- 11. Metas sem acompanhamento ---------- */
export function MetasSemAcompanhamento() {
  const metas = producao.metas.filter((m) => !m.acompanhado);
  return (
    <Secao
      id="metas"
      titulo="Metas por produto"
      icone={EyeOff}
      subtitulo={producao.metas_subtitulo ?? "Metas por produto sem acompanhamento diário no painel."}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {metas.map((m) => (
          <article key={m.frente} className="painel-card border-dashed p-4">
            <div className="text-xs text-muted-foreground">{m.frente}</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="num text-2xl font-extrabold">{fmt(m.meta_mes, 0)}</span>
              <span className="text-xs text-muted-foreground">{m.unidade}/mês</span>
            </div>
            {m.acumulado_oficial != null ? (
              <dl className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                <dt className="text-muted-foreground">Acumulado até {fmtData(m.acumulado_ate ?? "")}</dt>
                <dt className="text-muted-foreground">% da meta</dt>
                <dd className="num font-semibold">{fmt(m.acumulado_oficial, m.acumulado_oficial >= 1000 ? 0 : 1)}</dd>
                <dd className="num font-semibold">{fmtPct((m.acumulado_oficial / m.meta_mes) * 100)}</dd>
                {m.meta_dia_reposicionada != null && (
                  <>
                    <dt className="col-span-2 mt-1 text-muted-foreground">Nova meta por dia</dt>
                    <dd className="num col-span-2 font-semibold">
                      {fmt(m.meta_dia_reposicionada, 1)} {m.unidade}/dia
                    </dd>
                  </>
                )}
              </dl>
            ) : (
              <div className="mt-3 inline-flex rounded-full bg-neutral-soft px-2.5 py-1 text-[11px] font-semibold text-neutral">Sem dado diário</div>
            )}
            <div className="mt-2 text-xs text-muted-foreground">
              Responsável: <span className="text-foreground">{m.responsavel}</span>
            </div>
          </article>
        ))}
      </div>
    </Secao>
  );
}

/* ---------- 12. Notas e fontes ---------- */
export function NotasFontes() {
  const notas = producao.notas;
  return (
    <footer id="notas" className="scroll-mt-24 border-t border-border pt-8">
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-primary">
        <ClipboardList className="size-5 text-primary" /> Notas e fontes
      </h2>
      <ul className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
        {notas.map((n) => (
          <li key={n} className="flex gap-2">
            <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" />
            {n}
          </li>
        ))}
      </ul>
    </footer>
  );
}
