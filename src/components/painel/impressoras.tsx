import { Printer } from "lucide-react";
import { producao } from "@/data/producao";
import { datasMaquinas, fmt, fmtData, fmtPct, resumoMaquinas, statusDe } from "@/lib/producao";
import { cn } from "@/lib/utils";
import { STATUS, Secao } from "./base";

export function Impressoras() {
  const datas = datasMaquinas(producao);
  const maquinas = resumoMaquinas(producao);

  return (
    <Secao
      id="impressoras"
      titulo="Impressoras por máquina"
      icone={Printer}
      subtitulo={`Atingimento diário = produção ÷ programado. Registros de ${fmtData(datas[0] ?? "")} a ${fmtData(datas.at(-1) ?? "")}. Emba roda por oportunidade, sem programado.`}
    >
      <div className="painel-card mb-4 overflow-x-auto p-4">
        <table className="w-full min-w-[560px] border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th className="w-24 text-left text-xs font-medium text-muted-foreground">Máquina</th>
              {datas.map((d) => (
                <th key={d} className="num text-center text-xs font-medium text-muted-foreground">
                  {fmtData(d)}
                </th>
              ))}
              <th className="num text-center text-xs font-semibold text-foreground">Acum.</th>
            </tr>
          </thead>
          <tbody>
            {maquinas.map((m) => (
              <tr key={m.maquina}>
                <th className="text-left font-semibold">{m.maquina}</th>
                {datas.map((d) => {
                  const c = m.dias[d];
                  const st = statusDe(c?.atingimento);
                  return (
                    <td
                      key={d}
                      className={cn(
                        "h-12 rounded-md text-center align-middle",
                        st ? STATUS[st].soft : "bg-muted/40",
                      )}
                      title={c ? `${fmt(c.producaoKg / 1000, 1)} t` : "sem registro"}
                    >
                      {c ? (
                        <>
                          <div className={cn("num text-sm font-bold", st ? STATUS[st].text : "text-muted-foreground")}>
                            {c.atingimento != null ? fmtPct(c.atingimento, 0) : "—"}
                          </div>
                          <div className="num text-[10px] text-muted-foreground">{fmt(c.producaoKg / 1000, 1)} t</div>
                        </>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">s/ reg.</span>
                      )}
                    </td>
                  );
                })}
                <td className={cn("h-12 rounded-md text-center", m.atingimento != null ? STATUS[statusDe(m.atingimento)!].soft : "bg-muted/40")}>
                  <div className={cn("num text-sm font-extrabold", m.atingimento != null ? STATUS[statusDe(m.atingimento)!].text : "text-muted-foreground")}>
                    {m.atingimento != null ? fmtPct(m.atingimento, 1) : "—"}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          {(["verde", "amarelo", "vermelho"] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <span className={cn("size-3 rounded-sm", STATUS[s].bg)} /> {STATUS[s].label}
            </span>
          ))}
          <span>— = sem programado</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {maquinas.map((m) => {
          const st = statusDe(m.atingimento);
          return (
            <article key={m.maquina} className="painel-card p-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-bold">{m.maquina}</h3>
                <span className={cn("num text-lg font-extrabold", st ? STATUS[st].text : "text-muted-foreground")}>
                  {m.atingimento != null ? fmtPct(m.atingimento, 1) : "—"}
                </span>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <Linha rotulo="Produção acum." valor={`${fmt(m.producaoKg / 1000, 1)} t`} />
                <Linha rotulo="Programado acum." valor={m.programadoKg != null ? `${fmt(m.programadoKg / 1000, 1)} t` : "—"} />
                <Linha rotulo="Refugo médio pond." valor={m.refugo != null ? fmtPct(m.refugo, 2) : "—"} alerta={(m.refugo ?? 0) >= 3} />
                <Linha
                  rotulo="Indisponível"
                  valor={m.indisponivelMin ? `${fmt(m.indisponivelMin, 0)} min` : "—"}
                  extra={m.indisponivelMin ? `${fmt(m.indisponivelMin / 60, 1)} h` : undefined}
                />
              </dl>
            </article>
          );
        })}
      </div>
    </Secao>
  );
}

function Linha({ rotulo, valor, extra, alerta }: { rotulo: string; valor: string; extra?: string | undefined; alerta?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <dt className="text-xs text-muted-foreground">{rotulo}</dt>
      <dd className={cn("num whitespace-nowrap text-right font-semibold", alerta && "text-bad")}>
        {valor}
        {extra && <span className="block text-[11px] font-normal text-muted-foreground">{extra}</span>}
      </dd>
    </div>
  );
}
