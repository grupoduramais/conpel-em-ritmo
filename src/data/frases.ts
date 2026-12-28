/**
 * Frases do dia: desempenho, liderança, trabalho em equipe e melhoria contínua.
 * Uma por dia, em rodízio. Para incluir uma nova, acrescente uma linha.
 * Só frases de autoria bem documentada (evitar citações de internet sem fonte).
 */
export interface Frase {
  texto: string;
  autor: string;
}

export const FRASES: Frase[] = [
  {
    texto: "A perfeição não é alcançável, mas, se a perseguirmos, podemos alcançar a excelência.",
    autor: "Vince Lombardi",
  },
  {
    texto:
      "Não há nada tão inútil quanto fazer com grande eficiência aquilo que não deveria ser feito.",
    autor: "Peter Drucker",
  },
  {
    texto: "Gestores fazem as coisas direito; líderes fazem a coisa certa.",
    autor: "Warren Bennis",
  },
  { texto: "Um sistema ruim vence uma boa pessoa todas as vezes.", autor: "W. Edwards Deming" },
  {
    texto: "O talento vence jogos, mas o trabalho em equipe e a inteligência vencem campeonatos.",
    autor: "Michael Jordan",
  },
  {
    texto: "Gênio é um por cento inspiração e noventa e nove por cento transpiração.",
    autor: "Thomas Edison",
  },
  {
    texto:
      "Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.",
    autor: "Sêneca",
  },
  {
    texto: "Um líder é aquele que conhece o caminho, percorre o caminho e mostra o caminho.",
    autor: "John C. Maxwell",
  },
  {
    texto: "Liderança não é estar no comando. É cuidar das pessoas sob o seu comando.",
    autor: "Simon Sinek",
  },
  { texto: "O bom é inimigo do ótimo.", autor: "Jim Collins" },
  {
    texto: "A única maneira de fazer um grande trabalho é amar o que você faz.",
    autor: "Steve Jobs",
  },
  {
    texto: "A vontade de vencer não é tão importante quanto a vontade de se preparar para vencer.",
    autor: "Bob Knight",
  },
  { texto: "Uma jornada de mil léguas começa com um único passo.", autor: "Lao Tsé" },
  {
    texto: "A força do time está em cada membro. A força de cada membro está no time.",
    autor: "Phil Jackson",
  },
  { texto: "Onde não há padrão, não pode haver melhoria.", autor: "Taiichi Ohno" },
  {
    texto:
      "Somos aquilo que fazemos repetidamente. A excelência, portanto, não é um ato, mas um hábito.",
    autor: "Will Durant",
  },
  {
    texto:
      "O sucesso não é por acaso. É trabalho duro, perseverança, aprendizado, estudo, sacrifício e amor pelo que você faz.",
    autor: "Pelé",
  },
  {
    texto: "Quando você se torna líder, o sucesso passa a ser fazer os outros crescerem.",
    autor: "Jack Welch",
  },
  {
    texto: "Não deixe o que você não pode fazer interferir no que você pode fazer.",
    autor: "John Wooden",
  },
  {
    texto: "As conquistas de uma organização são o resultado do esforço somado de cada indivíduo.",
    autor: "Vince Lombardi",
  },
  {
    texto: "Resultados vêm de explorar oportunidades, não de resolver problemas.",
    autor: "Peter Drucker",
  },
  {
    texto:
      "Não há segredos para o sucesso. Ele é fruto de preparação, trabalho duro e aprendizado com o fracasso.",
    autor: "Colin Powell",
  },
  {
    texto:
      "Liderança é a arte de fazer alguém realizar algo que você quer porque ele quer realizá-lo.",
    autor: "Dwight D. Eisenhower",
  },
  {
    texto: "As pessoas não compram o que você faz; compram o porquê você faz.",
    autor: "Simon Sinek",
  },
];

/** Data de hoje em João Pessoa (AAAA-MM-DD), igual no servidor e no navegador. */
export function hojeLocal(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

/** Frase do dia: muda à meia-noite de João Pessoa e percorre a lista em ordem. */
export function fraseDoDia(dataIso: string = hojeLocal()): Frase {
  const dias = Math.floor(
    Date.UTC(+dataIso.slice(0, 4), +dataIso.slice(5, 7) - 1, +dataIso.slice(8, 10)) / 86_400_000,
  );
  return FRASES[((dias % FRASES.length) + FRASES.length) % FRASES.length]!;
}
