import type { Analise, DadosProducao, FrentePrincipal, Maquina, Meta } from "@/data/producao";

/** Número de dias do mês do painel (campo "mes" dos dados, AAAA-MM). */
export function diasNoMes(d: Pick<DadosProducao, "mes">): number {
  const ano = Number(d.mes.slice(0, 4));
  const mes = Number(d.mes.slice(5, 7));
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}
export const FRENTES: FrentePrincipal[] = ["MAPEL", "Onduladeira", "Impressoras", "FASA"];
export const MAQUINAS: Maquina[] = ["Titan", "Toprint", "Tomasoni", "Hua Yu", "Emba"];

export type Status = "verde" | "amarelo" | "vermelho";

/** Semáforo: verde ≥ 98%, amarelo 90–98%, vermelho < 90%. */
export function statusDe(pct: number | null | undefined): Status | null {
  if (pct == null || !Number.isFinite(pct)) return null;
  if (pct >= 98) return "verde";
  if (pct >= 90) return "amarelo";
  return "vermelho";
}

export const diaDe = (iso: string) => Number(iso.slice(8, 10));

/* ---------------- formatação pt-BR ---------------- */
const nfCache = new Map<number, Intl.NumberFormat>();
export function fmt(n: number | null | undefined, casas = 1): string {
  if (n == null || !Number.isFinite(n)) return "—";
  let f = nfCache.get(casas);
  if (!f) {
    f = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    });
    nfCache.set(casas, f);
  }
  return f.format(n);
}
export const fmtPct = (n: number | null | undefined, casas = 1) =>
  n == null || !Number.isFinite(n) ? "—" : `${fmt(n, casas)}%`;
export const fmtData = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
/** Datas do mesmo mês em texto curto, com sequências agrupadas: "01, 05 e 21 a 26/12". */
export function listaDatas(isos: string[]): string {
  if (!isos.length) return "";
  const grupos: string[][] = [];
  for (const iso of isos) {
    const grupo = grupos.at(-1);
    if (grupo && diaDe(iso) === diaDe(grupo.at(-1)!) + 1) grupo.push(iso);
    else grupos.push([iso]);
  }
  const dia = (iso: string) => iso.slice(8, 10);
  const partes = grupos.flatMap((g) =>
    g.length > 2 ? [`${dia(g[0]!)} a ${dia(g.at(-1)!)}`] : g.map(dia),
  );
  return `${juntar(partes)}/${isos[0]!.slice(5, 7)}`;
}
const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const diaSemana = (iso: string) => DIAS_SEMANA[new Date(`${iso}T12:00:00`).getDay()];

/* ---------------- datas ---------------- */
export function hojeDe(d: DadosProducao): string {
  const todas = [
    ...d.diario.map((r) => r.data),
    ...d.maquinas.map((r) => r.data),
    ...d.fasa.map((r) => r.data),
  ];
  return todas.sort().at(-1)!;
}

/** Todas as datas do mês até "hoje" (01 … hoje). */
export function datasAteHoje(d: DadosProducao): string[] {
  const hoje = hojeDe(d);
  const prefixo = `${d.mes}-`;
  return Array.from(
    { length: diaDe(hoje) },
    (_, i) => `${prefixo}${String(i + 1).padStart(2, "0")}`,
  );
}

export function metaDe(d: DadosProducao, frente: string): Meta {
  const m = d.metas.find((x) => x.frente === frente);
  if (!m) throw new Error(`Meta não encontrada: ${frente}`);
  return m;
}

/* ---------------- frentes ---------------- */
export interface PontoDia {
  data: string;
  producao: number | null;
  estimativa: boolean;
  /** acumulado até a data (null se não houver registro da frente nessa data) */
  acumulado: number | null;
}

/** Dia do mês em que a frente não produz por programação (domingo na FASA, parada programada). */
function naoProduz(d: DadosProducao, meta: Meta, dia: number): boolean {
  const ano = Number(d.mes.slice(0, 4));
  const mes = Number(d.mes.slice(5, 7));
  if (meta.sem_producao_domingo && new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay() === 0) return true;
  const data = `${d.mes}-${String(dia).padStart(2, "0")}`;
  return (meta.paradas_programadas ?? []).includes(data);
}

export function serieFrente(d: DadosProducao, frente: FrentePrincipal): PontoDia[] {
  const datas = datasAteHoje(d);
  if (frente === "FASA") {
    return datas.map((data) => {
      const r = d.fasa.find((x) => x.data === data);
      return {
        data,
        producao: r?.producao_mil ?? null,
        estimativa: false,
        acumulado: r?.acumulado_mil ?? null,
      };
    });
  }
  const oficiais = (d.acumulados_oficiais ?? []).filter((a) => a.frente === frente);
  let acc = 0;
  return datas.map((data) => {
    const r = d.diario.find((x) => x.data === data && x.frente === frente);
    if (r) acc += r.producao;
    // Na data de um acumulado oficial, ele substitui a soma dos dias lançados até ali.
    const oficial = oficiais.find((o) => o.ate === data);
    if (oficial) acc = oficial.acumulado;
    return {
      data,
      producao: r?.producao ?? null,
      estimativa: r?.status === "estimativa",
      acumulado: r || oficial ? acc : null,
    };
  });
}

export interface ResumoFrente {
  frente: FrentePrincipal;
  descricao: string;
  responsavel: string;
  unidade: string;
  metaMes: number;
  metaDia: number;
  diasApurados: number;
  diasRestantes: number;
  acumulado: number;
  ritmoMeta: number;
  pctRitmo: number;
  pctMes: number;
  /** onde deveria estar hoje, em % do mês */
  marcadorPct: number;
  /** dias produtivos restantes (sem domingos da FASA e paradas programadas) */
  diasProdutivos: number;
  ritmoNecessario: number;
  mediaDiaria: number;
  projecao: number;
  ultimo: PontoDia | null;
  /** datas até a data do painel sem lançamento desta frente (contadas como zero) */
  datasSemDado: string[];
  diasSemDado: number;
  /** false quando a frente não tem nenhum lançamento no mês */
  temDado: boolean;
  /** último dia do mês do painel (AAAA-MM-DD) */
  fimDoMes: string;
  metaProvisoria: boolean;
  /** null quando a frente não tem nenhum lançamento no mês */
  status: Status | null;
  serie: PontoDia[];
}

export function resumoFrente(d: DadosProducao, frente: FrentePrincipal): ResumoFrente {
  const meta = metaDe(d, frente);
  const serie = serieFrente(d, frente);
  const comDado = serie.filter((p) => p.producao != null);
  const ultimo = comDado.at(-1) ?? null;

  // Todas as frentes são medidas até o mesmo dia: o último dia com dados no
  // painel. Dia sem lançamento conta como produção zero até o fechamento chegar.
  const diasApurados = diaDe(hojeDe(d));
  let acumulado: number;
  // Data até onde o acumulado informado já cobre os dias (não há dia faltando antes dela).
  let cobertoAte: string | null;
  if (frente === "FASA") {
    // FASA: o acumulado do mês vem informado pelo coordenador.
    const ult = [...d.fasa].sort((a, b) => a.data.localeCompare(b.data)).at(-1);
    acumulado = ult?.acumulado_mil ?? 0;
    cobertoAte = ult?.data ?? null;
  } else {
    // Se houver acumulado oficial, ele vale até a data informada; depois soma os dias lançados.
    const oficial = (d.acumulados_oficiais ?? [])
      .filter((a) => a.frente === frente)
      .sort((a, b) => a.ate.localeCompare(b.ate))
      .at(-1);
    const depois = oficial ? comDado.filter((p) => p.data > oficial.ate) : comDado;
    acumulado = (oficial?.acumulado ?? 0) + depois.reduce((s, p) => s + (p.producao ?? 0), 0);
    cobertoAte = oficial?.ate ?? null;
  }
  // Dias sem lançamento em qualquer ponto do mês (domingos da FASA e paradas programadas não contam).
  const datasSemDado = serie
    .filter((p) => p.producao == null && !(cobertoAte && p.data <= cobertoAte))
    .map((p) => p.data)
    .filter((data) => !naoProduz(d, meta, diaDe(data)));
  const temDado = comDado.length > 0 || cobertoAte != null;

  const metaDia = meta.meta_mes / diasNoMes(d);
  const ritmoMeta = metaDia * diasApurados;
  const pctRitmo = ritmoMeta > 0 ? (acumulado / ritmoMeta) * 100 : 0;
  const diasRestantes = diasNoMes(d) - diasApurados;
  // Dias produtivos que faltam: tira domingos (FASA) e datas de parada programada (MAPEL).
  let diasProdutivos = 0;
  for (let dia = diasApurados + 1; dia <= diasNoMes(d); dia++) if (!naoProduz(d, meta, dia)) diasProdutivos++;
  const mediaDiaria = diasApurados > 0 ? acumulado / diasApurados : 0;

  return {
    frente,
    descricao: meta.descricao ?? "",
    responsavel: meta.responsavel,
    unidade: meta.unidade,
    metaMes: meta.meta_mes,
    metaDia,
    diasApurados,
    diasRestantes,
    acumulado,
    ritmoMeta,
    pctRitmo,
    pctMes: (acumulado / meta.meta_mes) * 100,
    marcadorPct: (diasApurados / diasNoMes(d)) * 100,
    diasProdutivos,
    ritmoNecessario: diasProdutivos > 0 ? (meta.meta_mes - acumulado) / diasProdutivos : 0,
    mediaDiaria,
    projecao: mediaDiaria * diasNoMes(d),
    ultimo,
    datasSemDado,
    diasSemDado: datasSemDado.length,
    temDado,
    fimDoMes: `${d.mes}-${diasNoMes(d)}`,
    metaProvisoria: meta.meta_provisoria ?? false,
    status: temDado ? statusDe(pctRitmo) : null,
    serie,
  };
}

export const juntar = (itens: string[]) =>
  itens.length <= 1 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;

export function fraseResumo(resumos: ResumoFrente[]): string {
  const desc = (r: ResumoFrente) => `${r.frente} (${fmtPct(r.pctRitmo)})`;
  const verdes = resumos.filter((r) => r.status === "verde").map(desc);
  const amarelos = resumos.filter((r) => r.status === "amarelo").map(desc);
  const vermelhos = resumos.filter((r) => r.status === "vermelho").map(desc);
  const partes: string[] = [];
  if (verdes.length)
    partes.push(`${juntar(verdes)} ${verdes.length > 1 ? "estão" : "está"} no ritmo da meta`);
  if (amarelos.length)
    partes.push(`${juntar(amarelos)} ${amarelos.length > 1 ? "estão" : "está"} levemente abaixo`);
  if (vermelhos.length)
    partes.push(
      `${juntar(vermelhos)} ${vermelhos.length > 1 ? "estão" : "está"} abaixo do ritmo e ${vermelhos.length > 1 ? "pedem" : "pede"} ação`,
    );
  return partes.length ? `${partes.join("; ")}.` : "Sem dados.";
}

/* ---------------- resumo do dia ---------------- */
export interface ResumoDiaFrente {
  frente: FrentePrincipal;
  unidade: string;
  producao: number | null;
  estimativa: boolean;
  metaDia: number;
  atingimento: number | null;
  saldo: number | null;
  status: Status | null;
}

export function resumoDoDia(d: DadosProducao, data: string): ResumoDiaFrente[] {
  return FRENTES.map((frente) => {
    const meta = metaDe(d, frente);
    const metaDia = meta.meta_mes / diasNoMes(d);
    const p = serieFrente(d, frente).find((x) => x.data === data);
    const producao = p?.producao ?? null;
    const atingimento = producao != null ? (producao / metaDia) * 100 : null;
    return {
      frente,
      unidade: meta.unidade,
      producao,
      estimativa: p?.estimativa ?? false,
      metaDia,
      atingimento,
      saldo: producao != null ? producao - metaDia : null,
      status: statusDe(atingimento),
    };
  });
}

/* ---------------- evolução do ritmo ---------------- */
export function evolucaoRitmo(d: DadosProducao) {
  const series = Object.fromEntries(FRENTES.map((f) => [f, serieFrente(d, f)])) as Record<
    FrentePrincipal,
    PontoDia[]
  >;
  return datasAteHoje(d).map((data, i) => {
    const linha: Record<string, string | number | null> = { data: fmtData(data) };
    for (const f of FRENTES) {
      const p = series[f][i];
      const metaDia = metaDe(d, f).meta_mes / diasNoMes(d);
      linha[f] = p?.acumulado != null ? (p.acumulado / (metaDia * diaDe(data))) * 100 : null;
    }
    return linha;
  });
}

/* ---------------- máquinas ---------------- */
/** Média de refugo ponderada pela produção, ignorando nulos. */
export function refugoPonderado(
  itens: { producao: number; refugo: number | null | undefined }[],
): number | null {
  const validos = itens.filter((x) => x.refugo != null && x.producao > 0);
  const peso = validos.reduce((s, x) => s + x.producao, 0);
  if (peso === 0) return null;
  return validos.reduce((s, x) => s + x.producao * (x.refugo as number), 0) / peso;
}

export function datasMaquinas(d: DadosProducao): string[] {
  return [...new Set(d.maquinas.map((m) => m.data))].sort();
}

export function atingimentoMaquina(producaoKg: number, programadoKg: number | null): number | null {
  return programadoKg ? (producaoKg / programadoKg) * 100 : null;
}

export interface ResumoMaquina {
  maquina: Maquina;
  producaoKg: number;
  programadoKg: number | null;
  atingimento: number | null;
  refugo: number | null;
  indisponivelMin: number;
  dias: Record<string, { producaoKg: number; atingimento: number | null } | undefined>;
}

export function resumoMaquinas(d: DadosProducao): ResumoMaquina[] {
  return MAQUINAS.map((maquina) => {
    const regs = d.maquinas.filter((m) => m.maquina === maquina);
    const producaoKg = regs.reduce((s, r) => s + r.producao_kg, 0);
    const temProgramado = regs.some((r) => r.programado_kg != null);
    const programadoKg = temProgramado
      ? regs.reduce((s, r) => s + (r.programado_kg ?? 0), 0)
      : null;
    const dias: ResumoMaquina["dias"] = {};
    for (const r of regs)
      dias[r.data] = {
        producaoKg: r.producao_kg,
        atingimento: atingimentoMaquina(r.producao_kg, r.programado_kg),
      };
    return {
      maquina,
      producaoKg,
      programadoKg,
      atingimento: atingimentoMaquina(producaoKg, programadoKg),
      refugo: refugoPonderado(regs.map((r) => ({ producao: r.producao_kg, refugo: r.refugo_pct }))),
      indisponivelMin: regs.reduce((s, r) => s + (r.indisponivel_min ?? 0), 0),
      dias,
    };
  });
}

/* ---------------- refugo diário ---------------- */
export const SERIES_REFUGO = ["MAPEL", "Onduladeira", ...MAQUINAS] as const;

export function refugoDiario(d: DadosProducao) {
  return datasAteHoje(d).map((data) => {
    const linha: Record<string, string | number | null> = { data: fmtData(data) };
    for (const f of ["MAPEL", "Onduladeira"] as const) {
      linha[f] = d.diario.find((x) => x.data === data && x.frente === f)?.refugo_pct ?? null;
    }
    for (const m of MAQUINAS) {
      linha[m] = d.maquinas.find((x) => x.data === data && x.maquina === m)?.refugo_pct ?? null;
    }
    return linha;
  });
}

/** Refugo acima deste valor é pico isolado: não define a altura do gráfico. */
const REFUGO_PICO_PCT = 10;

/** Altura do eixo, picos fora dela e séries com e sem dado no mês. */
export function escalaRefugo(linhas: Record<string, string | number | null>[]) {
  const pontos = linhas.flatMap((l) =>
    SERIES_REFUGO.flatMap((serie) => {
      const valor = l[serie];
      return typeof valor === "number" ? [{ data: String(l["data"]), serie, valor }] : [];
    }),
  );
  const normais = pontos.filter((p) => p.valor <= REFUGO_PICO_PCT).map((p) => p.valor);
  const comDado = SERIES_REFUGO.filter((s) => pontos.some((p) => p.serie === s));
  return {
    topo: Math.max(5, Math.ceil(Math.max(0, ...normais))),
    foraDaEscala: pontos.filter((p) => p.valor > REFUGO_PICO_PCT),
    comDado,
    semDado: SERIES_REFUGO.filter((s) => !comDado.includes(s)),
  };
}

/* ---------------- leitura executiva ---------------- */
/** Agrupa por período, mais recente primeiro (usa a última data dd/mm do texto do período). */
export function analisePorPeriodo(itens: Analise[]): { periodo: string; itens: Analise[] }[] {
  const chave = (p: string) => {
    const m = [...p.matchAll(/(\d{2})\/(\d{2})/g)].at(-1);
    return m ? Number(m[2]) * 100 + Number(m[1]) : 0;
  };
  const grupos = new Map<string, Analise[]>();
  for (const a of itens) grupos.set(a.periodo, [...(grupos.get(a.periodo) ?? []), a]);
  return [...grupos.entries()]
    .map(([periodo, lista]) => ({ periodo, itens: lista.sort((a, b) => a.ordem - b.ordem) }))
    .sort((a, b) => chave(b.periodo) - chave(a.periodo));
}

/** Diferença balança × nota fiscal em % da balança. */
export const diferencaPct = (balanca: number, diferenca: number) => (diferenca / balanca) * 100;
