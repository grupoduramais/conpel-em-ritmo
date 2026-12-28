import type { ResumoFrente } from "@/lib/producao";
import { fmt, fmtData, fmtPct, listaDatas } from "@/lib/producao";
import { cn } from "@/lib/utils";
import { BarraMes, COR_SERIE, FotoFrente, SEM_DADO, STATUS, Sparkline, StatusPill } from "./base";

export function FrenteCard({ r }: { r: ResumoFrente }) {
  const s = r.status ? STATUS[r.status] : SEM_DADO;
  const seTemDado = (texto: string) => (r.temDado ? texto : "—");
  const u = r.unidade;
  const casas = 1;
  return (
    <article className={cn("painel-card flex flex-col gap-4 border-t-4 p-5", s.border)}>
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <FotoFrente frente={r.frente} className="size-12" />
          <div>
            <h3 className="text-base font-bold leading-tight text-primary">{r.frente}</h3>
            <p className="text-xs text-muted-foreground">
              {r.descricao} · {r.responsavel}
            </p>
          </div>
        </div>
        <StatusPill status={r.status} />
      </header>

      <div>
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Ritmo da meta
        </div>
        <div className={cn("num text-5xl font-extrabold leading-none sm:text-6xl", s.text)}>
          {seTemDado(fmtPct(r.pctRitmo))}
        </div>
        {!r.temDado && (
          <div className="mt-1 text-xs font-medium text-muted-foreground">
            Nenhum lançamento no mês até agora
          </div>
        )}
        {r.temDado && r.diasSemDado > 0 && (
          <div className="mt-1 text-xs font-medium text-warn-ink">
            {r.diasSemDado === 1
              ? `1 dia sem lançamento (${listaDatas(r.datasSemDado)}), contado como zero`
              : `${r.diasSemDado} dias sem lançamento (${listaDatas(r.datasSemDado)}), contados como zero`}
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>
            <span className="num font-semibold text-foreground">{seTemDado(fmtPct(r.pctMes))}</span> do mês
          </span>
          <span>
            hoje deveria: <span className="num">{fmtPct(r.marcadorPct)}</span> ({r.diasApurados}/
            {r.diasApurados + r.diasRestantes} dias)
          </span>
        </div>
        <BarraMes pctMes={r.pctMes} marcadorPct={r.marcadorPct} status={r.status} />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <Item rotulo="Acumulado" valor={seTemDado(fmt(r.acumulado, casas))} unidade={u} destaque />
        <Item rotulo="Meta do mês" valor={fmt(r.metaMes, 0)} unidade={u} extra={r.metaProvisoria ? "provisória, igual ao mês anterior" : undefined} />
        <Item
          rotulo={`Necessário/dia até ${fmtData(r.fimDoMes)}`}
          valor={seTemDado(fmt(r.ritmoNecessario, 1))}
          unidade={u}
          extra={`meta diária ${fmt(r.metaDia, 1)}`}
        />
        <Item
          rotulo={r.ultimo ? `Último dia · ${fmtData(r.ultimo.data)}` : "Último dia"}
          valor={fmt(r.ultimo?.producao, 1)}
          unidade={u}
          extra={r.ultimo?.estimativa ? "estimativa" : undefined}
        />
        <Item
          rotulo="Projeção do mês"
          valor={seTemDado(fmt(r.projecao, 0))}
          unidade={u}
          extra={r.temDado ? `${fmtPct((r.projecao / r.metaMes) * 100, 0)} da meta` : undefined}
          className="col-span-2"
        />
      </dl>

      <div className="mt-auto">
        <Sparkline
          valores={r.serie.map((p) => ({ v: p.producao, estimativa: p.estimativa }))}
          referencia={r.metaDia}
          cor={COR_SERIE[r.frente] ?? "var(--primary)"}
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>{r.serie[0] ? fmtData(r.serie[0].data) : ""}</span>
          <span>– – meta diária</span>
          <span>{fmtData(r.serie.at(-1)?.data ?? "")}</span>
        </div>
      </div>
    </article>
  );
}

function Item({
  rotulo,
  valor,
  unidade,
  extra,
  destaque,
  className,
}: {
  rotulo: string;
  valor: string;
  unidade: string;
  extra?: string | undefined;
  destaque?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-[11px] text-muted-foreground">{rotulo}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-1.5">
        <span className={cn("num font-bold", destaque ? "text-xl" : "text-lg")}>{valor}</span>
        <span className="text-xs text-muted-foreground">{unidade}</span>
        {extra && (
          <span className="w-full text-[11px] text-muted-foreground sm:w-auto">· {extra}</span>
        )}
      </dd>
    </div>
  );
}
