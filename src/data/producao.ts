/**
 * Dados de produção da Conpel do mês corrente (uso restrito · líderes).
 * Meses fechados ficam em arquivos próprios (ex.: producao-2026-11.ts).
 *
 * Para atualizar o painel dia a dia, basta acrescentar linhas nos arrays abaixo
 * (diario, maquinas, fasa) e, quando houver, novos recordes, alertas e análises.
 * Todos os cálculos (ritmo, projeção, semáforo) são feitos em src/lib/producao.ts.
 * Datas no formato ISO "AAAA-MM-DD".
 */

export type FrentePrincipal = "MAPEL" | "Onduladeira" | "Impressoras" | "FASA";
export type Maquina = "Titan" | "Toprint" | "Tomasoni" | "Hua Yu" | "Emba";
export type Prioridade = "Alta" | "Média" | "Baixa";

export interface Meta {
  frente: string;
  descricao?: string;
  unidade: string;
  meta_mes: number;
  responsavel: string;
  acompanhado: boolean;
  /** meta repetida do mês anterior, à espera da tabela oficial */
  meta_provisoria?: boolean;
  /** datas de parada programada (AAAA-MM-DD): não contam como dia produtivo nem como dia sem lançamento */
  paradas_programadas?: string[];
  /** a frente não produz aos domingos */
  sem_producao_domingo?: boolean;
  /** metas sem dado diário: acumulado oficial informado pela gestão */
  acumulado_oficial?: number;
  acumulado_ate?: string;
  /** meta diária definida na reposição das metas */
  meta_dia_reposicionada?: number;
}

/** Acumulado do mês informado oficialmente (substitui a soma dos dias até a data). */
export interface AcumuladoOficial {
  frente: Exclude<FrentePrincipal, "FASA">;
  ate: string;
  acumulado: number;
  fonte: string;
}

export interface RegistroDiario {
  data: string;
  frente: Exclude<FrentePrincipal, "FASA">;
  /** toneladas */
  producao: number;
  refugo_pct?: number | null;
  status: "fechado" | "estimativa";
}

export interface RegistroMaquina {
  data: string;
  maquina: Maquina;
  producao_kg: number;
  /** null = máquina roda por oportunidade, sem programado (Emba) */
  programado_kg: number | null;
  refugo_pct: number | null;
  indisponivel_min: number | null;
}

export interface RegistroFasa {
  data: string;
  producao_mil: number;
  /** acumulado informado pela FASA (não somar a produção diária) */
  acumulado_mil: number;
}

export interface Recorde {
  indicador: string;
  valor: number;
  unidade: string;
  data: string;
  /** recorde anterior; ausente quando não informado */
  anterior?: number;
  anterior_data?: string;
}

export interface Expedicao {
  produto: string;
  unidade: string;
  balanca: number;
  nota_fiscal: number;
  diferenca: number;
}

export interface Alerta {
  ordem: number;
  prioridade: Prioridade;
  tema: string;
  onde: string;
  situacao: string;
  responsavel: string;
}

export interface Analise {
  periodo: string;
  ordem: number;
  tema: string;
  leitura: string;
  implicacao: string;
}

export interface DadosProducao {
  /** mês do painel, AAAA-MM */
  mes: string;
  /** rótulo exibido no cabeçalho, ex.: "Dezembro 2026" */
  rotulo_mes: string;
  /** subtítulo da seção Metas por produto */
  metas_subtitulo?: string;
  /** notas de cálculo e fontes do mês */
  notas: string[];
  metas: Meta[];
  acumulados_oficiais: AcumuladoOficial[];
  diario: RegistroDiario[];
  maquinas: RegistroMaquina[];
  fasa: RegistroFasa[];
  recordes: Recorde[];
  expedicao: Expedicao[];
  alertas: Alerta[];
  analise: Analise[];
}

export const producao: DadosProducao = {
  mes: "2026-12",
  rotulo_mes: "Dezembro 2026",
  notas: [
    "Ritmo da meta = meta do mês ÷ 31 × dias apurados. Percentual do ritmo = acumulado ÷ ritmo da meta.",
    "Ritmo necessário = (meta − acumulado) ÷ dias produtivos restantes até 31/12. FASA não produz aos domingos; MAPEL desconta a parada de 22/12.",
    "Metas de dezembro tiradas do grupo até chegar a tabela oficial: papel 4.000 t (Guto, 07/12); Onduladeira 120 t/dia × 31 = 3.720 t (Guto, 09 e 20/12); Impressoras 3.310 t e FASA 1.450 mil sacos, iguais a novembro.",
    "Onduladeira: 01/12 tratado como parada programada (manutenção que se estendeu até 02/12).",
    "MAPEL: todos os números de dezembro são estimativas da rebobinadeira (Eduardo Vinco/Adilso). Sem estimativa de 01, 05, 09, 11, 17, 21 e de 23 a 27/12: contam como zero.",
    "Impressoras: total diário = soma das planilhas por máquina (produção líquida). Onde o comunicado do Juarez diverge, vale a soma: 09/12 (81,205 × 80,956 t) e 18/12 (81,591 × 80,941 t) — o comunicado somou a produção bruta de uma máquina; 11 e 16/12 com diferença de 2 e 20 kg; 27/12 com diferença de 50 kg (81,501 × 81,451 t), a confirmar. Sem planilha nem total de 13 e 14/12. As planilhas confirmam que os comunicados datados de 16/12 e 17/12 são de 15/12 e 18/12.",
    "Nenhuma frente tem lançamento de 21 a 26/12. Esses dias contam como zero e puxam para baixo o ritmo e a projeção até os números chegarem.",
    "Titan em 27/12: 142 min parados na planilha, sem os 10 min de limpeza de clichê do 2º turno, que estão com erro de fórmula.",
    "Projeção do mês = média diária × 31.",
    "Semáforo: verde ≥ 98% do ritmo da meta, amarelo de 90% a 98%, vermelho abaixo de 90%.",
    "Metas e volumes são internos e de uso restrito (Protocolo Fase 02).",
  ],
  metas: [
    { frente: "MAPEL", descricao: "Papel", unidade: "t", meta_mes: 4000, responsavel: "Adilso", acompanhado: true, paradas_programadas: ["2026-12-22"] },
    { frente: "Onduladeira", descricao: "Chapas", unidade: "t", meta_mes: 3720, responsavel: "Matheus", acompanhado: true, paradas_programadas: ["2026-12-01"] },
    { frente: "Impressoras", descricao: "Titan, Toprint, Tomasoni, Hua Yu", unidade: "t", meta_mes: 3310, responsavel: "Juarez", acompanhado: true, meta_provisoria: true },
    { frente: "FASA", descricao: "Sacos", unidade: "mil sacos", meta_mes: 1450, responsavel: "João Batista", acompanhado: true, meta_provisoria: true, sem_producao_domingo: true },
  ],

  acumulados_oficiais: [],

  diario: [
    { data: "2026-12-02", frente: "MAPEL", producao: 142.544, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-03", frente: "MAPEL", producao: 134.008, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-04", frente: "MAPEL", producao: 156.325, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-06", frente: "MAPEL", producao: 89.54, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-07", frente: "MAPEL", producao: 112.464, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-08", frente: "MAPEL", producao: 111.573, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-10", frente: "MAPEL", producao: 117.55, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-12", frente: "MAPEL", producao: 103.114, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-13", frente: "MAPEL", producao: 125.01, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-14", frente: "MAPEL", producao: 108.805, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-15", frente: "MAPEL", producao: 96.022, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-16", frente: "MAPEL", producao: 97.088, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-18", frente: "MAPEL", producao: 101.346, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-19", frente: "MAPEL", producao: 79.186, refugo_pct: null, status: "estimativa" },
    { data: "2026-12-20", frente: "MAPEL", producao: 69.93, refugo_pct: null, status: "estimativa" },

    { data: "2026-12-02", frente: "Onduladeira", producao: 69.528, refugo_pct: null, status: "fechado" },
    { data: "2026-12-03", frente: "Onduladeira", producao: 98.443, refugo_pct: null, status: "fechado" },
    { data: "2026-12-04", frente: "Onduladeira", producao: 108.736, refugo_pct: null, status: "fechado" },
    { data: "2026-12-05", frente: "Onduladeira", producao: 106.405, refugo_pct: null, status: "fechado" },
    { data: "2026-12-06", frente: "Onduladeira", producao: 68.405, refugo_pct: null, status: "fechado" },
    { data: "2026-12-07", frente: "Onduladeira", producao: 104.89, refugo_pct: null, status: "fechado" },
    { data: "2026-12-08", frente: "Onduladeira", producao: 114.522, refugo_pct: null, status: "fechado" },
    { data: "2026-12-09", frente: "Onduladeira", producao: 100.021, refugo_pct: null, status: "fechado" },
    { data: "2026-12-10", frente: "Onduladeira", producao: 102.295, refugo_pct: null, status: "fechado" },
    { data: "2026-12-11", frente: "Onduladeira", producao: 110.161, refugo_pct: null, status: "fechado" },
    { data: "2026-12-12", frente: "Onduladeira", producao: 115.202, refugo_pct: null, status: "fechado" },
    { data: "2026-12-13", frente: "Onduladeira", producao: 93.935, refugo_pct: null, status: "fechado" },
    { data: "2026-12-14", frente: "Onduladeira", producao: 75.554, refugo_pct: null, status: "fechado" },
    { data: "2026-12-15", frente: "Onduladeira", producao: 111.373, refugo_pct: null, status: "fechado" },
    { data: "2026-12-16", frente: "Onduladeira", producao: 108.351, refugo_pct: null, status: "fechado" },
    { data: "2026-12-17", frente: "Onduladeira", producao: 109.222, refugo_pct: null, status: "fechado" },
    { data: "2026-12-18", frente: "Onduladeira", producao: 84.183, refugo_pct: null, status: "fechado" },
    { data: "2026-12-19", frente: "Onduladeira", producao: 106.197, refugo_pct: null, status: "fechado" },
    { data: "2026-12-20", frente: "Onduladeira", producao: 110.726, refugo_pct: null, status: "fechado" },
    // 21 a 26/12 sem dados recebidos. 27/12: planilha do Matheus (líquida 81.798 kg; bruta 84.878 kg; refugo 3.080 kg).
    { data: "2026-12-27", frente: "Onduladeira", producao: 81.798, refugo_pct: 3.63, status: "fechado" },

    { data: "2026-12-01", frente: "Impressoras", producao: 58.593, status: "fechado" },
    { data: "2026-12-02", frente: "Impressoras", producao: 61.646, status: "fechado" },
    { data: "2026-12-03", frente: "Impressoras", producao: 98.201, status: "fechado" },
    { data: "2026-12-04", frente: "Impressoras", producao: 98.694, status: "fechado" },
    { data: "2026-12-05", frente: "Impressoras", producao: 101.586, status: "fechado" },
    { data: "2026-12-06", frente: "Impressoras", producao: 72.322, status: "fechado" },
    { data: "2026-12-07", frente: "Impressoras", producao: 78.62, status: "fechado" },
    { data: "2026-12-08", frente: "Impressoras", producao: 89.222, status: "fechado" },
    { data: "2026-12-09", frente: "Impressoras", producao: 80.956, status: "fechado" },
    { data: "2026-12-10", frente: "Impressoras", producao: 66.416, status: "fechado" },
    { data: "2026-12-11", frente: "Impressoras", producao: 95.731, status: "fechado" },
    { data: "2026-12-12", frente: "Impressoras", producao: 94.532, status: "fechado" },
    { data: "2026-12-15", frente: "Impressoras", producao: 86.26, status: "fechado" },
    { data: "2026-12-16", frente: "Impressoras", producao: 88.219, status: "fechado" },
    { data: "2026-12-17", frente: "Impressoras", producao: 93.535, status: "fechado" },
    { data: "2026-12-18", frente: "Impressoras", producao: 80.941, status: "fechado" },
    { data: "2026-12-19", frente: "Impressoras", producao: 88.75, status: "fechado" },
    { data: "2026-12-20", frente: "Impressoras", producao: 98.905, status: "fechado" },
    { data: "2026-12-27", frente: "Impressoras", producao: 81.451, status: "fechado" },
  ],

  // Planilhas por máquina do Juarez (pasta do grupo no Drive). Refugo % = refugo kg ÷ (líquida + refugo).
  // Hua Yu 07/12: planilha enviada repetia a de 03/12; valor = total do comunicado − soma das outras máquinas.
  // Toprint 06/12 e Titan 20/12: tempo de parada inconsistente na planilha (mais de 480 min num turno), deixado em branco.
  maquinas: [
    { data: "2026-12-01", maquina: "Tomasoni", producao_kg: 7839, programado_kg: 23334, refugo_pct: null, indisponivel_min: 80 },
    { data: "2026-12-01", maquina: "Titan", producao_kg: 18593, programado_kg: 37332, refugo_pct: 5.16, indisponivel_min: 110 },
    { data: "2026-12-01", maquina: "Toprint", producao_kg: 28957, programado_kg: 41667, refugo_pct: 2.79, indisponivel_min: 205 },
    { data: "2026-12-01", maquina: "Hua Yu", producao_kg: 3204, programado_kg: 4299, refugo_pct: 6.43, indisponivel_min: 540 },
    { data: "2026-12-02", maquina: "Hua Yu", producao_kg: 2628, programado_kg: 8000, refugo_pct: 5.26, indisponivel_min: 540 },
    { data: "2026-12-02", maquina: "Titan", producao_kg: 19590, programado_kg: 37332, refugo_pct: 1.54, indisponivel_min: 820 },
    { data: "2026-12-02", maquina: "Toprint", producao_kg: 23504, programado_kg: 41667, refugo_pct: 1.89, indisponivel_min: 530 },
    { data: "2026-12-02", maquina: "Tomasoni", producao_kg: 15924, programado_kg: 23334, refugo_pct: 0.69, indisponivel_min: 690 },
    { data: "2026-12-03", maquina: "Hua Yu", producao_kg: 6325, programado_kg: 8000, refugo_pct: 2.29, indisponivel_min: 540 },
    { data: "2026-12-03", maquina: "Titan", producao_kg: 37656, programado_kg: 37332, refugo_pct: 0.98, indisponivel_min: 162 },
    { data: "2026-12-03", maquina: "Toprint", producao_kg: 31335, programado_kg: 41667, refugo_pct: 1.45, indisponivel_min: 425 },
    { data: "2026-12-03", maquina: "Tomasoni", producao_kg: 22885, programado_kg: 23334, refugo_pct: 3.11, indisponivel_min: 290 },
    { data: "2026-12-04", maquina: "Hua Yu", producao_kg: 6594, programado_kg: 8000, refugo_pct: 2.02, indisponivel_min: 540 },
    { data: "2026-12-04", maquina: "Titan", producao_kg: 35124, programado_kg: 37332, refugo_pct: 1.41, indisponivel_min: 250 },
    { data: "2026-12-04", maquina: "Tomasoni", producao_kg: 16482, programado_kg: 23334, refugo_pct: 3.86, indisponivel_min: 420 },
    { data: "2026-12-04", maquina: "Toprint", producao_kg: 40494, programado_kg: 41667, refugo_pct: 1.57, indisponivel_min: 245 },
    { data: "2026-12-05", maquina: "Hua Yu", producao_kg: 8026, programado_kg: 8000, refugo_pct: 1.57, indisponivel_min: 540 },
    { data: "2026-12-05", maquina: "Titan", producao_kg: 30659, programado_kg: 37332, refugo_pct: 2.08, indisponivel_min: 206 },
    { data: "2026-12-05", maquina: "Tomasoni", producao_kg: 21520, programado_kg: 23334, refugo_pct: 2.72, indisponivel_min: 429 },
    { data: "2026-12-05", maquina: "Toprint", producao_kg: 41381, programado_kg: 41667, refugo_pct: 0.91, indisponivel_min: 130 },
    { data: "2026-12-06", maquina: "Titan", producao_kg: 15043, programado_kg: 37332, refugo_pct: 2.38, indisponivel_min: 410 },
    { data: "2026-12-06", maquina: "Tomasoni", producao_kg: 16570, programado_kg: 23334, refugo_pct: 4.72, indisponivel_min: 325 },
    { data: "2026-12-06", maquina: "Toprint", producao_kg: 40709, programado_kg: 41667, refugo_pct: 1.37, indisponivel_min: null },
    { data: "2026-12-07", maquina: "Toprint", producao_kg: 23648, programado_kg: 41667, refugo_pct: 3.08, indisponivel_min: 460 },
    { data: "2026-12-07", maquina: "Tomasoni", producao_kg: 21925, programado_kg: 23334, refugo_pct: 3.26, indisponivel_min: 449 },
    { data: "2026-12-07", maquina: "Titan", producao_kg: 25984, programado_kg: 37332, refugo_pct: 2.62, indisponivel_min: 413 },
    { data: "2026-12-07", maquina: "Hua Yu", producao_kg: 7063, programado_kg: 8000, refugo_pct: null, indisponivel_min: null },
    { data: "2026-12-08", maquina: "Toprint", producao_kg: 35613, programado_kg: 41667, refugo_pct: 1.53, indisponivel_min: 275 },
    { data: "2026-12-08", maquina: "Tomasoni", producao_kg: 17237, programado_kg: 23334, refugo_pct: 3.9, indisponivel_min: 438 },
    { data: "2026-12-08", maquina: "Titan", producao_kg: 35076, programado_kg: 37332, refugo_pct: 1.65, indisponivel_min: 280 },
    { data: "2026-12-08", maquina: "Hua Yu", producao_kg: 1296, programado_kg: 1368, refugo_pct: 18.18, indisponivel_min: 540 },
    { data: "2026-12-09", maquina: "Hua Yu", producao_kg: 6940, programado_kg: 8000, refugo_pct: 3.46, indisponivel_min: 540 },
    { data: "2026-12-09", maquina: "Titan", producao_kg: 26491, programado_kg: 37332, refugo_pct: 2.75, indisponivel_min: 309 },
    { data: "2026-12-09", maquina: "Tomasoni", producao_kg: 18753, programado_kg: 23334, refugo_pct: 3.75, indisponivel_min: 505 },
    { data: "2026-12-09", maquina: "Toprint", producao_kg: 28772, programado_kg: 41667, refugo_pct: 1.95, indisponivel_min: 600 },
    { data: "2026-12-10", maquina: "Hua Yu", producao_kg: 3335, programado_kg: 8000, refugo_pct: 1.36, indisponivel_min: 540 },
    { data: "2026-12-10", maquina: "Titan", producao_kg: 21581, programado_kg: 37332, refugo_pct: 1.79, indisponivel_min: 325 },
    { data: "2026-12-10", maquina: "Tomasoni", producao_kg: 15702, programado_kg: 23334, refugo_pct: 1.41, indisponivel_min: 273 },
    { data: "2026-12-10", maquina: "Toprint", producao_kg: 25798, programado_kg: 41667, refugo_pct: 0.86, indisponivel_min: 470 },
    { data: "2026-12-11", maquina: "Hua Yu", producao_kg: 7160, programado_kg: 8000, refugo_pct: 1.72, indisponivel_min: 540 },
    { data: "2026-12-11", maquina: "Titan", producao_kg: 33849, programado_kg: 37332, refugo_pct: 1.15, indisponivel_min: 265 },
    { data: "2026-12-11", maquina: "Tomasoni", producao_kg: 17609, programado_kg: 23334, refugo_pct: 2.3, indisponivel_min: 342 },
    { data: "2026-12-11", maquina: "Toprint", producao_kg: 37113, programado_kg: 41667, refugo_pct: 1.85, indisponivel_min: 158 },
    { data: "2026-12-12", maquina: "Titan", producao_kg: 30094, programado_kg: 37332, refugo_pct: 1.22, indisponivel_min: 280 },
    { data: "2026-12-12", maquina: "Tomasoni", producao_kg: 24262, programado_kg: 23334, refugo_pct: 2.44, indisponivel_min: 305 },
    { data: "2026-12-12", maquina: "Toprint", producao_kg: 40176, programado_kg: 41667, refugo_pct: 0.68, indisponivel_min: 180 },
    { data: "2026-12-15", maquina: "Toprint", producao_kg: 34421, programado_kg: 41667, refugo_pct: 1.65, indisponivel_min: 175 },
    { data: "2026-12-15", maquina: "Tomasoni", producao_kg: 14196, programado_kg: 23334, refugo_pct: 1.75, indisponivel_min: 625 },
    { data: "2026-12-15", maquina: "Titan", producao_kg: 37643, programado_kg: 37332, refugo_pct: 2.0, indisponivel_min: 325 },
    { data: "2026-12-16", maquina: "Titan", producao_kg: 35654, programado_kg: 37332, refugo_pct: 1.46, indisponivel_min: 175 },
    { data: "2026-12-16", maquina: "Tomasoni", producao_kg: 17873, programado_kg: 23334, refugo_pct: 2.66, indisponivel_min: 260 },
    { data: "2026-12-16", maquina: "Toprint", producao_kg: 34692, programado_kg: 41667, refugo_pct: 1.13, indisponivel_min: 298 },
    { data: "2026-12-17", maquina: "Titan", producao_kg: 39083, programado_kg: 37332, refugo_pct: 1.11, indisponivel_min: 255 },
    { data: "2026-12-17", maquina: "Tomasoni", producao_kg: 11745, programado_kg: 23334, refugo_pct: 3.37, indisponivel_min: 719 },
    { data: "2026-12-17", maquina: "Toprint", producao_kg: 41410, programado_kg: 41667, refugo_pct: 0.88, indisponivel_min: 156 },
    { data: "2026-12-17", maquina: "Hua Yu", producao_kg: 1297, programado_kg: 8000, refugo_pct: null, indisponivel_min: 590 },
    { data: "2026-12-18", maquina: "Hua Yu", producao_kg: 7775, programado_kg: 8000, refugo_pct: 0.09, indisponivel_min: 590 },
    { data: "2026-12-18", maquina: "Titan", producao_kg: 36753, programado_kg: 37332, refugo_pct: 0.65, indisponivel_min: 150 },
    { data: "2026-12-18", maquina: "Tomasoni", producao_kg: 12039, programado_kg: 23334, refugo_pct: 4.94, indisponivel_min: 364 },
    { data: "2026-12-18", maquina: "Toprint", producao_kg: 24374, programado_kg: 41667, refugo_pct: 2.6, indisponivel_min: 274 },
    { data: "2026-12-19", maquina: "Tomasoni", producao_kg: 14290, programado_kg: 23334, refugo_pct: 3.18, indisponivel_min: 485 },
    { data: "2026-12-19", maquina: "Titan", producao_kg: 39634, programado_kg: 37332, refugo_pct: 1.23, indisponivel_min: 185 },
    { data: "2026-12-19", maquina: "Toprint", producao_kg: 34826, programado_kg: 41667, refugo_pct: 0.62, indisponivel_min: 170 },
    { data: "2026-12-20", maquina: "Toprint", producao_kg: 41202, programado_kg: 41667, refugo_pct: 0.29, indisponivel_min: 105 },
    { data: "2026-12-20", maquina: "Titan", producao_kg: 42780, programado_kg: 37332, refugo_pct: 0.39, indisponivel_min: null },
    { data: "2026-12-20", maquina: "Tomasoni", producao_kg: 14923, programado_kg: 23334, refugo_pct: 1.84, indisponivel_min: 350 },
    { data: "2026-12-27", maquina: "Titan", producao_kg: 41807, programado_kg: 37332, refugo_pct: 0.79, indisponivel_min: 142 },
    { data: "2026-12-27", maquina: "Tomasoni", producao_kg: 14713, programado_kg: 23334, refugo_pct: 5.38, indisponivel_min: 485 },
    { data: "2026-12-27", maquina: "Toprint", producao_kg: 24931, programado_kg: 41667, refugo_pct: 1.2, indisponivel_min: 275 },
  ],

  // FASA sem lançamento em dezembro até agora.
  fasa: [],

  recordes: [
    { indicador: "Papel (MAPEL), produção diária", valor: 156.325, unidade: "t", data: "2026-12-04", anterior: 142.381, anterior_data: "2026-11-06" },
    { indicador: "Ondulado, produção mensal", valor: 3291.377, unidade: "t", data: "2026-11-30", anterior: 3128.747, anterior_data: "2026-10-31" },
    { indicador: "Fábrica de caixas, produção mensal", valor: 2819.29, unidade: "t", data: "2026-11-30" },
  ],

  expedicao: [],

  alertas: [
    { ordem: 1, prioridade: "Alta", tema: "Todas as frentes abaixo do ritmo na 1ª quinzena", onde: "MAPEL, Onduladeira, Impressoras", situacao: "Até 20/12: papel 1.644,5 t (63,7% do ritmo de 4.000 t), Onduladeira 1.898,1 t (79,1% do ritmo de 3.720 t) e Impressoras 1.533,1 t (71,8% do ritmo de 3.310 t). O Guto apontou 274 t abaixo em 11/12 e uma 1ª quinzena bem abaixo de novembro (16/12). Reuniões diárias às 11h a partir de 21/12.", responsavel: "Todos os gestores, Eva, PCP (Cantareli)" },
    { ordem: 2, prioridade: "Alta", tema: "Onduladeira não chega mais a 120 t/dia", onde: "Onduladeira", situacao: "Até 20/12, média de 99,9 t nos 19 dias com produção. O Guto (18 e 20/12) cobra a causa definitiva: papel, operação ou manutenção. A Eva soma cerca de 2.000 minutos de parada por qualidade do papel no mês (quebras de miolo, emendas). A redução da gramatura da pizza de 350 para 320 g/m² tira volume em tonelada (Matheus estima cerca de 45 t em 10 dias). Troca da lona em 14/12 (664 min de parada); bomba de cola da GU e vapor também pararam a máquina.", responsavel: "Matheus, Eva, Adilso, Manutenção" },
    { ordem: 3, prioridade: "Alta", tema: "MAPEL sem constância depois do recorde", onde: "MAPEL", situacao: "Recorde de 156,3 t em 04/12, mas queda para 79,2 t (19/12) e 69,9 t (20/12): faixas úmidas no papel de 100 g, quebras na rebobinadeira, pó nos primeiros secadores, bomba de vácuo, pinhão do 1º grupo e caldeira aos domingos. 5 dias sem estimativa (01, 05, 09, 11 e 17/12). O Guto pediu ao Pádua os 5 maiores improdutivos (multiscreen à frente) e um plano com manutenção e elétrica. Parada em 22/12, com limpeza da caldeira.", responsavel: "Adilso, Eduardo Vinco, Pádua, Manutenção" },
    { ordem: 4, prioridade: "Alta", tema: "Meta de papel fora de alcance", onde: "MAPEL", situacao: "Em 20/12, faltavam 2.355,5 t para as 4.000 t em 10 dias produtivos (sem 22/12): 235,5 t/dia, acima do recorde. A projeção pela média é de 2.549 t. Rever a meta ou registrar a lacuna na reunião diária.", responsavel: "Guto, Adilso, Cantareli" },
    { ordem: 5, prioridade: "Alta", tema: "Falta de chapas para as impressoras", onde: "Tomasoni, Hua Yu, Titan", situacao: "Paradas por falta de chapas em 01, 02, 06, 07, 09 e 10/12 (Tomasoni 16 h e Hua Yu 7 h só em 01/12). A queda da Onduladeira chega direto às impressoras. O Guto (19/12): \"A Conpel não pode ficar limitada 100% a caixa de pizza\".", responsavel: "PCP (Cantareli), Matheus, Juarez" },
    { ordem: 6, prioridade: "Alta", tema: "Clamps e empilhadeiras", onde: "Onduladeira / Logística", situacao: "Em 06/12 o motor de partida da clamps falhou e a onda C parou por falta de papel; houve ainda apagão nos painéis e problema no exaustor do refile (68,4 t no dia). TCM 02 na oficina aguardando peças. O Guto pôs a clamps como prioridade zero em 07/12. Retirada de refugo do porão parada por falta de empilhadeira (Adilso, 03/12).", responsavel: "Eduardo Vinco, Eva, Alexandre Coutinho, Anderson (Suprimentos)" },
    { ordem: 7, prioridade: "Alta", tema: "Hua Yu e Tomasoni", onde: "Impressoras", situacao: "Hua Yu com faca da orelha gasta e produto não conforme (12/12), facas novas aguardadas há mais de um mês; pedido Cipan transferido. Tomasoni parada para manutenção em 15/12. O Guto (20/12): Tomasoni fazendo 12 t é preferível desligar; o mínimo é 10 t por turno. Só o operador do 1º turno sabe operar a Emba (Juarez).", responsavel: "Juarez, Anderson (Suprimentos), Manutenção, Eva" },
    { ordem: 8, prioridade: "Alta", tema: "Dados de dezembro incompletos", onde: "Painel", situacao: "Nenhuma frente tem lançamento de 21 a 26/12, e a MAPEL também não tem 27/12. Antes disso faltam MAPEL 01, 05, 09, 11 e 17/12 e Impressoras 13 e 14/12. Tudo conta como zero, então ritmo e projeção estão abaixo do real. Sem FASA e sem o painel balança × nota fiscal de dezembro. Metas de Impressoras e FASA são as de novembro até chegar a tabela.", responsavel: "Júlio (Marketing), gestores das frentes" },
    { ordem: 9, prioridade: "Média", tema: "Expedição cheia com corridas longas", onde: "Logística", situacao: "Para voltar às corridas longas a programação vai antecipar papéis e encher a expedição (Cristiane, 11/12). O Alexandre projeta alto fluxo na logística nos próximos 15 dias e pede reforço de pessoal a partir de 16/12 e reparo dos porta-paletes.", responsavel: "Alexandre Coutinho, Tibério, Comercial (Tasso)" },
    { ordem: 10, prioridade: "Média", tema: "Paradas programadas de janeiro", onde: "Tomasoni, Onduladeira", situacao: "Tomasoni: 24 h de 04/01 (19h) a 05/01 (19h). Onduladeira: 13 h em 12/01. O Guto pediu planejar já o que a MAPEL e a Onduladeira precisam na parada de janeiro.", responsavel: "Eva, Manutenção, Cantareli" },
  ],

  analise: [
    { periodo: "21/12", ordem: 4, tema: "Impressoras por máquina, 01 a 20/12", leitura: "Atingimento do programado: Titan 83,5% (561,3 t), Toprint 81,1% (608,4 t), Hua Yu 72,0% (61,6 t) e Tomasoni 71,8% (301,8 t). Refugo médio: Tomasoni 2,92%, Hua Yu 2,63%, Titan 1,58% e Toprint 1,41%. Tempo parado: Tomasoni 122 h, Hua Yu 101 h, Titan 82 h e Toprint 81 h. Titan e Toprint passaram de 100% em vários dias da 2ª quinzena (Titan 114,6% em 20/12).", implicacao: "Quando há chapa, Titan e Toprint entregam o programado; a falta de chapas e as paradas elétricas da Tomasoni (máquina desligando sozinha em 18 e 19/12, várias OS abertas) são o que derruba o total. A Hua Yu rodou só um turno ou parou em vários dias (faca da orelha, falta de pedido e de chapa)." },
    { periodo: "21/12", ordem: 1, tema: "Fechamento de novembro", leitura: "Novos recordes mensais: ondulado 3.291,4 t e fábrica de caixas 2.819,3 t (Cantareli, 01/12), além do terceiro recorde seguido de caixas de pizza. Últimos números de 30/11: MAPEL 115,2 t (estimativa), Onduladeira 77,7 t, Impressoras 89,5 t e 643,7 mil caixas de pizza.", implicacao: "Novembro mostrou a capacidade do time. Dezembro começou com a parada da Onduladeira e não recuperou o ritmo." },
    { periodo: "21/12", ordem: 2, tema: "Onde dezembro está", leitura: "Até 20/12 (dia 20 de 31): papel 1.644,5 t (41,1% da meta), Onduladeira 1.898,1 t (51,0%), Impressoras 1.533,1 t (46,3%). Pela média, o mês fecha em cerca de 2.549 t de papel, 2.942 t de ondulado e 2.376 t nas impressoras.", implicacao: "Para fechar as metas seriam necessários 235,5 t/dia na MAPEL, 165,6 t/dia na Onduladeira e 161,5 t/dia nas impressoras: acima do que as máquinas fizeram em qualquer dia do mês. Vale definir com a Diretoria a meta realista de fechamento." },
    { periodo: "21/12", ordem: 3, tema: "Papel é a causa comum", leitura: "A MAPEL oscila (de 156 t a 70 t), a qualidade das bobinas para a Onduladeira (cerca de 2.000 min de parada) e a Onduladeira deixa as impressoras sem chapas.", implicacao: "O plano dos 5 maiores improdutivos da MAPEL e a regra de 7 dias de cura do papel (Guto, 20/12) atacam a origem. A reunião diária das 11h deve acompanhar esses dois itens." },
  ],
};
