import { describe, expect, it } from "vitest";
import type { DadosProducao } from "@/data/producao";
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
const producao = metasOriginais(ate(producaoAtual, "2026-11-07"));
import {
  analisePorPeriodo,
  diferencaPct,
  hojeDe,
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
    const { producao: dez } = await import("@/data/producao");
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
  });
});
