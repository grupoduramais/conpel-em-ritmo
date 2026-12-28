import { describe, expect, it } from "vitest";
import type { DadosProducao } from "@/data/producao";
import { producao as dezembroAtual } from "@/data/producao";
import { producaoNovembro as producaoAtual } from "@/data/producao-2026-11";

/** Recorte fixo dos dados até 07/11, para a conferência não mudar a cada dia lançado. */
const ate = (d: DadosProducao, limite: string): DadosProducao => ({
  ...d,
  acumulados_oficiais: d.acumulados_oficiais.filter((a) => a.ate <= limite),
  diario: d.diario.filter((r) => r.data <= limite),
  maquinas: d.maquinas.filter((r) => r.data <= limite),
  fasa: d.fasa.filter((r) => r.data <= limite),
});
/** Metas originais do mês, antes da reposição de 13/11. */
const metasOriginais = (d: DadosProducao): DadosProducao => ({
  ...d,
  metas: d.metas.map((m) =>
    m.frente === "MAPEL"
      ? { ...m, meta_mes: 3700, paradas_programadas: [] }
      : m.frente === "FASA"
        ? { ...m, meta_mes: 1400, sem_producao_domingo: false }
        : m,
  ),
});
const dezembro = ate(dezembroAtual, "2026-12-20");
const producao = metasOriginais(ate(producaoAtual, "2026-11-07"));
import {
  analisePorPeriodo,
  diferencaPct,
  escalaRefugo,
  hojeDe,
  listaDatas,
  refugoPonderado,
  resumoFrente,
  resumoMaquinas,
  statusDe,
} from "./producao";

describe("semáforo", () => {
  it("verde a partir de 98%", () => {
    expect(statusDe(98)).toBe("verde");
    expect(statusDe(97.99)).toBe("amarelo");
  });
  it("amarelo entre 90% e 98%, vermelho abaixo de 90%", () => {
    expect(statusDe(90)).toBe("amarelo");
    expect(statusDe(89.9)).toBe("vermelho");
  });
});

describe("conferência após 07/11", () => {
  it("hoje é a última data dos dados", () => {
    expect(hojeDe(producao)).toBe("2026-11-07");
  });
  it("MAPEL: 876,1 t, 101,5% do ritmo, 122,8 t/dia necessários", () => {
    const r = resumoFrente(producao, "MAPEL");
    expect(r.acumulado).toBeCloseTo(876.1, 1);
    expect(r.pctRitmo).toBeCloseTo(101.5, 1);
    expect(r.ritmoNecessario).toBeCloseTo(122.8, 1);
  });
  it("Onduladeira: 814,7 t, 99,8% do ritmo, 116,8 t/dia necessários", () => {
    const r = resumoFrente(producao, "Onduladeira");
    expect(r.acumulado).toBeCloseTo(814.7, 1);
    expect(r.pctRitmo).toBeCloseTo(99.8, 1);
    expect(r.ritmoNecessario).toBeCloseTo(116.8, 1);
  });
  it("Impressoras: 647,5 t e 83,8% do ritmo (meta 110,3 t/dia)", () => {
    const r = resumoFrente(producao, "Impressoras");
    expect(r.acumulado).toBeCloseTo(647.5, 1);
    expect(r.pctRitmo).toBeCloseTo(83.8, 1);
    expect(r.metaDia).toBeCloseTo(110.3, 1);
  });
  it("FASA usa o acumulado informado e é medida até a data do painel", () => {
    const r = resumoFrente(producao, "FASA");
    expect(r.acumulado).toBe(174.5);
    expect(r.diasApurados).toBe(7);
    expect(r.diasSemDado).toBe(1);
    // 174,5 ÷ (1.400 ÷ 30 × 7)
    expect(r.pctRitmo).toBeCloseTo(53.4, 1);
  });
  it("projeção = média diária × 30", () => {
    const r = resumoFrente(producao, "MAPEL");
    expect(r.projecao).toBeCloseTo((876.059 / 7) * 30, 3);
  });
});

describe("frente sem o dado do dia", () => {
  it("é medida até a data do painel, com o dia sem lançamento contado como zero", () => {
    const dados: DadosProducao = {
      ...producao,
      diario: [
        ...producao.diario,
        {
          data: "2026-11-08",
          frente: "Onduladeira",
          producao: 107.902,
          refugo_pct: null,
          status: "fechado",
        },
      ],
    };
    expect(hojeDe(dados)).toBe("2026-11-08");
    const mapel = resumoFrente(dados, "MAPEL");
    expect(mapel.diasApurados).toBe(8);
    expect(mapel.diasSemDado).toBe(1);
    expect(mapel.acumulado).toBeCloseTo(876.1, 1);
    // 876,1 ÷ (3.700 ÷ 30 × 8)
    expect(mapel.pctRitmo).toBeCloseTo(88.8, 1);
    expect(mapel.ritmoNecessario).toBeCloseTo((3700 - mapel.acumulado) / 22, 6);
    const ond = resumoFrente(dados, "Onduladeira");
    expect(ond.diasApurados).toBe(8);
    expect(ond.diasSemDado).toBe(0);
    expect(ond.acumulado).toBeCloseTo(922.6, 1);
  });
});

describe("reposição das metas em 13/11", () => {
  const ate12 = ate(producaoAtual, "2026-11-12");
  it("bate com a tabela Metas Objetivo (acumulado até 12/11)", () => {
    const papel = resumoFrente(ate12, "MAPEL");
    expect(papel.acumulado).toBeCloseTo(1164.539, 3);
    expect(papel.diasProdutivos).toBe(16);
    expect(papel.ritmoNecessario).toBeCloseTo(159.716, 2);
    const ond = resumoFrente(ate12, "Onduladeira");
    expect(ond.acumulado).toBeCloseTo(1373.697, 2);
    expect(ond.ritmoNecessario).toBeCloseTo(118.128, 2);
    const sacos = resumoFrente(ate12, "FASA");
    expect(sacos.acumulado).toBe(424.5);
    expect(sacos.diasProdutivos).toBe(15);
    expect(sacos.ritmoNecessario).toBeCloseTo(68.37, 2);
  });
  it("depois do acumulado oficial, soma os dias lançados", () => {
    const dados: DadosProducao = {
      ...ate12,
      diario: [
        ...ate12.diario,
        { data: "2026-11-13", frente: "MAPEL", producao: 150, refugo_pct: null, status: "fechado" },
      ],
    };
    expect(resumoFrente(dados, "MAPEL").acumulado).toBeCloseTo(1314.539, 3);
  });
});

describe("máquinas", () => {
  it("Titan acumulado perto de 75% do programado", () => {
    const titan = resumoMaquinas(producao).find((m) => m.maquina === "Titan")!;
    expect(titan.atingimento).toBeCloseTo(75.0, 1);
  });
  it("Emba sem programado", () => {
    const emba = resumoMaquinas(producao).find((m) => m.maquina === "Emba")!;
    expect(emba.programadoKg).toBeNull();
    expect(emba.atingimento).toBeNull();
  });
  it("refugo ponderado pela produção ignora nulos", () => {
    expect(
      refugoPonderado([
        { producao: 100, refugo: 1 },
        { producao: 300, refugo: 3 },
        { producao: 500, refugo: null },
      ]),
    ).toBe(2.5);
  });
});

describe("expedição e leitura", () => {
  it("diferença da pizza passa de 5% da balança", () => {
    expect(diferencaPct(235.896, 15.362)).toBeGreaterThanOrEqual(5);
  });
  it("leitura executiva com período mais recente primeiro", () => {
    const base = { ordem: 1, tema: "t", leitura: "l", implicacao: "i" };
    const grupos = analisePorPeriodo([
      { ...base, periodo: "Semana 01 a 06/11" },
      { ...base, periodo: "08/11" },
      { ...base, periodo: "07/11" },
    ]);
    expect(grupos.map((g) => g.periodo)).toEqual(["08/11", "07/11", "Semana 01 a 06/11"]);
  });
});

describe("dezembro", () => {
  it("mês de 31 dias e conferência até 20/12", async () => {
    const dez = dezembro;
    const { diasNoMes } = await import("./producao");
    expect(diasNoMes(dez)).toBe(31);
    const mapel = resumoFrente(dez, "MAPEL");
    expect(mapel.acumulado).toBeCloseTo(1644.505, 3);
    // 4.000 ÷ 31 × 20 = 2.580,6 t
    expect(mapel.pctRitmo).toBeCloseTo(63.7, 1);
    // 21 a 31/12 sem a parada de 22/12
    expect(mapel.diasProdutivos).toBe(10);
    const ond = resumoFrente(dez, "Onduladeira");
    expect(ond.acumulado).toBeCloseTo(1898.149, 3);
    expect(ond.diasSemDado).toBe(0);
    expect(mapel.fimDoMes).toBe("2026-12-31");
  });
  it("dias sem lançamento no meio do mês aparecem, menos as paradas programadas", () => {
    const dias = (f: "MAPEL" | "Onduladeira" | "Impressoras") =>
      resumoFrente(dezembro, f).datasSemDado.map((x) => Number(x.slice(8)));
    expect(dias("MAPEL")).toEqual([1, 5, 9, 11, 17]);
    expect(dias("Impressoras")).toEqual([13, 14]);
    expect(dias("Onduladeira")).toEqual([]);
    expect(listaDatas(["2026-12-13", "2026-12-14"])).toBe("13 e 14/12");
    const comFalha = ["05", "21", "22", "23"].map((x) => `2026-12-${x}`);
    expect(listaDatas(comFalha)).toBe("05 e 21 a 23/12");
  });
  it("frente sem nenhum lançamento no mês fica sem semáforo", () => {
    const semFasa: DadosProducao = { ...dezembro, fasa: [] };
    expect(resumoFrente(semFasa, "FASA").temDado).toBe(false);
    expect(resumoFrente(semFasa, "FASA").status).toBeNull();
    const comFasa: DadosProducao = {
      ...dezembro,
      fasa: [{ data: "2026-12-20", producao_mil: 0, acumulado_mil: 0 }],
    };
    expect(resumoFrente(comFasa, "FASA").status).toBe("vermelho");
  });
});

describe("consistência dos lançamentos", () => {
  it("27/12: total das Impressoras é a soma das máquinas", () => {
    const soma = dezembroAtual.maquinas
      .filter((m) => m.data === "2026-12-27")
      .reduce((s, m) => s + m.producao_kg, 0);
    const total = dezembroAtual.diario.find(
      (r) => r.data === "2026-12-27" && r.frente === "Impressoras",
    );
    expect(soma / 1000).toBeCloseTo(total!.producao, 3);
  });
});

describe("escala do refugo", () => {
  it("pico acima de 10% não define o eixo e é listado à parte", () => {
    const linhas = [
      { data: "01/12", MAPEL: null, "Hua Yu": 6.43 },
      { data: "08/12", MAPEL: null, "Hua Yu": 18.18 },
    ];
    const e = escalaRefugo(linhas);
    expect(e.topo).toBe(7);
    expect(e.foraDaEscala).toEqual([{ data: "08/12", serie: "Hua Yu", valor: 18.18 }]);
    expect(e.comDado).toEqual(["Hua Yu"]);
    expect(e.semDado).toContain("MAPEL");
  });
  it("mês sem pico mantém o eixo de 0 a 5%", () => {
    expect(escalaRefugo([{ data: "01/12", Titan: 2 }]).topo).toBe(5);
  });
});
