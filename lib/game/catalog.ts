import type { PuzzleConfig } from './types.ts';

export const GAME_CATALOG: PuzzleConfig[] = [
  {
    id: 'math-rush',
    slug: 'math-rush',
    name: 'Cálculo Rápido',
    category: 'Arithmetic',
    description: 'Resolva operações aritméticas simples o mais rápido possível.',
    icon: 'Calculator',
    tutorial: [
      { text: 'Observe a operação matemática no centro da tela.' },
      { text: 'Use o teclado numérico para digitar o resultado correto.' },
      { text: 'O jogo avança automaticamente assim que você acerta!' },
    ],
  },
  {
    id: 'grid-memory',
    slug: 'grid-memory',
    name: 'Memória Visual',
    category: 'Memory',
    description: 'Memorize a posição dos blocos que aparecem na tela.',
    icon: 'Grid3X3',
    tutorial: [
      { text: 'Primeiro, alguns blocos ficarão destacados. Tente memorizar suas posições.' },
      { text: 'Quando eles desaparecerem, clique nos espaços vazios para revelar os blocos.' },
      { text: 'Acerte todos para subir de nível e ganhar mais tempo.' },
    ],
  },
  {
    id: 'stroop-test',
    slug: 'stroop-test',
    name: 'Conflito de Cores',
    category: 'Logic',
    description: 'Identifique a cor da palavra, ignorando o texto escrito.',
    icon: 'Palette',
    tutorial: [
      { text: 'Uma palavra colorida aparecerá no centro. Ignore o que está escrito.' },
      { text: 'Olhe apenas para a cor da fonte.' },
      { text: 'Selecione o botão que nomeia a cor correta.' },
    ],
  },
  {
    id: 'shape-stack',
    slug: 'shape-stack',
    name: 'Rotação Mental',
    category: 'Spatial',
    description: 'Determine se as formas rotacionadas são idênticas.',
    icon: 'RotateCw',
    tutorial: [
      { text: 'Duas grades com padrões de blocos aparecerão lado a lado.' },
      { text: 'A grade da direita pode estar rotacionada em 90°, 180° ou 270°.' },
      { text: 'Decida se o padrão de blocos é exatamente o mesmo ou não.' },
    ],
  },
  {
    id: 'pattern-pursuit',
    slug: 'pattern-pursuit',
    name: 'Pattern Pursuit',
    category: 'Visual',
    description: 'Encontre o ícone intruso na grade o mais rápido possível.',
    icon: 'Search',
    tutorial: [
      { text: 'Uma grade de ícones aparecerá na tela.' },
      { text: 'Todos os ícones são iguais, exceto um.' },
      { text: 'Clique no ícone diferente para avançar e ganhar pontos.' },
    ],
  },
  {
    id: 'neural-react',
    slug: 'neural-react',
    name: 'Neural React',
    category: 'Reaction',
    description: 'Teste sua velocidade de reação. Clique assim que a cor mudar.',
    icon: 'Zap',
    tutorial: [
      { text: 'Aguarde a tela ficar verde.' },
      { text: 'Assim que a cor mudar, clique o mais rápido que puder.' },
      { text: 'Tente bater seu recorde de milissegundos.' },
    ],
  },
];

export function getGameBySlug(gameSlug: string) {
  return GAME_CATALOG.find((game) => game.slug === gameSlug) ?? null;
}
