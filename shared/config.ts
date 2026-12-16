export interface Category {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
}

export const EVENT_TITLE = 'Prêmio Melhores do Ano';
export const EVENT_SUBTITLE = 'Confraternização de Fim de Ano';

export const CATEGORIES: Category[] = [
  {
    id: 'fofoqueiro',
    title: 'Fofoqueiro(a) do ano',
    subtitle: 'Sabe de tudo antes mesmo de acontecer — o plantão oficial da galera.',
    icon: 'MessageCircle',
  },
  {
    id: 'maromba',
    title: 'Mister / Miss Maromba',
    subtitle: 'Foco no treino, proteína em dia e shape falando mais alto.',
    icon: 'Dumbbell',
  },
  {
    id: 'artista',
    title: 'Artista do ano',
    subtitle: 'Domina os palcos, os memes, as histórias ou qualquer improviso.',
    icon: 'Sparkles',
  },
  {
    id: 'simpatia',
    title: 'Mister / Miss Simpatia',
    subtitle: 'Sorriso fácil, energia leve e presença que ilumina o ambiente.',
    icon: 'Smile',
  },
  {
    id: 'masterchef',
    title: 'Master Chef',
    subtitle: 'Quando assume a cozinha ou a churrasqueira, todo mundo respeita.',
    icon: 'ChefHat',
  },
  {
    id: 'dorminhoco',
    title: 'Mais dorminhoco(a)',
    subtitle: 'Especialista em sonecas estratégicas e mestre do "só mais 5 minutinhos".',
    icon: 'Moon',
  },
  {
    id: 'mao_de_vaca',
    title: 'Mão de vaca',
    subtitle: 'Na hora de dividir a conta, sempre surge uma ligação urgente.',
    icon: 'PiggyBank',
  },
  {
    id: 'emocionado',
    title: 'Mais emocionado(a)',
    subtitle: 'Vive tudo no volume máximo — do primeiro oi ao último áudio.',
    icon: 'Heart',
  },
  {
    id: 'gente_boa',
    title: 'Mais gente boa',
    subtitle: 'Parceiro(a) pra todas as horas, impossível não gostar.',
    icon: 'Handshake',
  },
  {
    id: 'cachaceiro',
    title: 'Cachaceiro(a) do ano',
    subtitle: 'Não deixa o copo vazio nem a resenha acabar cedo.',
    icon: 'Wine',
  },
  {
    id: 'atleta',
    title: 'Atleta do ano',
    subtitle: 'Disposição de sobra, espírito esportivo e fôlego invejável.',
    icon: 'Medal',
  },
];

export const NOMINEES: string[] = [
  'Auricelio',
  'Batista',
  'Benito',
  'Brenda',
  'Direne',
  'Edson',
  'Elis',
  'Elson',
  'Izabel',
  'Juan',
  'Junior',
  'Larissa',
  'Lucia',
  'Neiva',
  'Yasmin',
];

export type VotesMap = Record<string, string>;
