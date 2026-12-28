import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { producao } from "@/data/producao";
import { datasAteHoje, diaSemana, diasNoMes, fmt, fmtData, fmtPct, hojeDe, resumoDoDia } from "@/lib/producao";
import { cn } from "@/lib/utils";
import { FotoFrente, STATUS, Secao, StatusPill } from "./base";

export function ResumoDia() {
  const datas = datasAteHoje(producao);
  const [data, setData] = useState(hojeDe(producao));
  const itens = resumoDoDia(producao, data);

  return (
    <Secao id="dia" titulo="Resumo do dia" icone={CalendarDays} subtitulo={`Produção do dia contra a meta diária (meta do mês ÷ ${diasNoMes(producao)}).`}>
      <div className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Escolha a data">
        {[...datas].reverse().map((d) => (
          <button
            key={d}
            role="tab"
            aria-selected={d === data}
            onClick={() => setData(d)}
            className={cn(
              "flex shrink-0 flex-col items-center rounded-xl border px-3.5 py-2 text-sm transition-colors",
              d === data
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-accent",
            )}
          >
            <span className="num font-bold">{fmtData(d)}</span>
            <span className={cn("text-[11px]", d === data ? "text-primary-foreground/80" : "text-muted-foreground")}>{diaSemana(d)}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {itens.map((it) => {
          const s = it.status ? STATUS[it.status] : null;
          const positivo = (it.saldo ?? 0) >= 0;
          return (
            <article key={it.frente} className={cn("painel-card p-5", s && `border-l-4 ${s.border}`)}>
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  <FotoFrente frente={it.frente} className="size-8 rounded-lg" /> {it.frente}
                </span>
                <StatusPill status={it.status} />
              </div>
              {it.producao == null ? (
                <p className="py-6 text-sm text-muted-foreground">Sem registro em {fmtData(data)}.</p>
              ) : (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className="num text-4xl font-extrabold">{fmt(it.producao, 1)}</span>
                    <span className="text-sm text-muted-foreground">{it.unidade}</span>
                    {it.estimativa && <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">estimativa</span>}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <div className="text-[11px] text-muted-foreground">Meta do dia</div>
                      <div className="num font-semibold">{fmt(it.metaDia, 1)}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-muted-foreground">Atingimento</div>
                      <div className={cn("num font-bold", s?.text)}>{fmtPct(it.atingimento)}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-muted-foreground">{positivo ? "Superávit" : "Faltaram"}</div>
                      <div className={cn("num font-semibold", positivo ? "text-ok-ink" : "text-bad-ink")}>
                        {positivo ? "+" : "−"}
                        {fmt(Math.abs(it.saldo ?? 0), 1)}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </Secao>
  );
}
