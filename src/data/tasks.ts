import { FaceId, VertexId } from '../utils/geometry3d';

export type ModuleId = 'elements' | 'fillBlank' | 'counting' | 'calculations' | 'equations';

export interface DiagramHighlight {
  vertices?: VertexId[];
  edges?: string[];
  faces?: FaceId[];
  diagonals?: Array<{ from: VertexId; to: VertexId; color?: 'rose' | 'violet' | 'emerald' }>;
  hideDefaultDiagonal?: boolean;
  dimensions?: { a: string; b: string; c: string };
  boxScale?: { a: number; b: number; c: number };
  truncatedMode?: boolean;
  truncatedHighlight?: 'all' | 'cutFaces' | 'cutEdges' | 'vertices';
}

export interface ElementQuestion {
  id: string;
  title: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    hoverHighlight?: DiagramHighlight;
  }>;
  correctOptionId: string;
  initialHighlight: DiagramHighlight;
  solvedHighlight: DiagramHighlight;
  explanation: string;
}

export interface FillBlankSegment {
  type: 'text' | 'blank';
  content?: string;
  blankIndex?: number;
}

export interface FillBlankQuestion {
  id: string;
  title: string;
  segments: FillBlankSegment[];
  blanks: Array<{
    correctWord: string;
    hint: string;
  }>;
  wordBank: string[];
  initialHighlight: DiagramHighlight;
  explanation: string;
}

export interface CountingQuestion {
  id: string;
  title: string;
  prompt: string;
  isTruncatedTask?: boolean;
  options: Array<{
    id: string;
    label: string;
  }>;
  correctOptionId: string;
  initialHighlight: DiagramHighlight;
  solvedHighlight: DiagramHighlight;
  explanation: string;
}

export interface CalculationQuestion {
  id: string;
  title: string;
  formulaHint: string;
  prompt: string;
  given: { a: number; b: number; c: number; unit: string };
  targetType: 'diagonal' | 'lateralArea' | 'totalArea' | 'volume';
  options: Array<{
    id: string;
    label: string;
  }>;
  correctOptionId: string;
  initialHighlight: DiagramHighlight;
  solvedHighlight: DiagramHighlight;
  explanation: string;
}

export interface EquationQuestion {
  id: string;
  title: string;
  prompt: string;
  step1Label: string;
  equationOptions: Array<{
    id: string;
    label: string;
  }>;
  correctEquationId: string;
  step2Label: string;
  valueOptions: Array<{
    id: string;
    label: string;
  }>;
  correctValueId: string;
  initialHighlight: DiagramHighlight;
  explanation: string;
}

export interface FormulaCard {
  id: string;
  title: string;
  formula: string;
  description: string;
  accent: 'sky' | 'emerald' | 'amber' | 'rose' | 'violet';
}

export const MODULE_META: Array<{
  id: ModuleId;
  shortTitle: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'elements',
    shortTitle: 'Элементы',
    title: '1. Вершины, рёбра, грани и диагонали',
    subtitle: 'Вращайте чертёж и находите указанные элементы параллелепипеда',
  },
  {
    id: 'fillBlank',
    shortTitle: 'Свойства',
    title: '2. Свойства фигуры (выбор пропущенных слов)',
    subtitle: 'Вставьте подходящие математические термины без ввода с клавиатуры',
  },
  {
    id: 'counting',
    shortTitle: 'Счёт и спилы',
    title: '3. Количество элементов и спиленные вершины',
    subtitle: 'Подсчитайте элементы обычного и усечённого параллелепипеда',
  },
  {
    id: 'calculations',
    shortTitle: 'Вычисления',
    title: '4. Площади поверхностей, диагональ и объём',
    subtitle: 'Решите задачи по размерам на чертеже и выберите верный ответ',
  },
  {
    id: 'equations',
    shortTitle: 'Уравнения',
    title: '5. Задачи на составление уравнений',
    subtitle: 'Составьте уравнение по кратным отношениям и найдите искомую величину',
  },
];

export const ELEMENT_QUESTIONS: ElementQuestion[] = [
  {
    id: 'el-1',
    title: 'Пространственная диагональ',
    prompt: 'Какой отрезок является диагональю параллелепипеда, выходящей из вершины A?',
    options: [
      { id: 'AC', label: 'AC', hoverHighlight: { diagonals: [{ from: 'A', to: 'C', color: 'violet' }] } },
      { id: 'AC1', label: 'AC₁', hoverHighlight: { diagonals: [{ from: 'A', to: 'C1', color: 'rose' }] } },
      { id: 'AD1', label: 'AD₁', hoverHighlight: { diagonals: [{ from: 'A', to: 'D1', color: 'violet' }] } },
      { id: 'AB1', label: 'AB₁', hoverHighlight: { diagonals: [{ from: 'A', to: 'B1', color: 'violet' }] } },
    ],
    correctOptionId: 'AC1',
    initialHighlight: {
      vertices: ['A'],
      hideDefaultDiagonal: true,
    },
    solvedHighlight: {
      vertices: ['A', 'C1'],
      diagonals: [{ from: 'A', to: 'C1', color: 'emerald' }],
    },
    explanation:
      'Диагональ параллелепипеда соединяет две его противоположные вершины, не лежащие в одной грани. Для вершины A противоположной является вершина C₁, поэтому диагональ — AC₁. Отрезки AC, AD₁ и AB₁ — это диагонали граней.',
  },
  {
    id: 'el-2',
    title: 'Параллельные рёбра',
    prompt: 'Укажите все рёбра, параллельные боковому ребру AA₁ (подсвечено на чертеже).',
    options: [
      { id: 'opt1', label: 'BB₁, CC₁, DD₁', hoverHighlight: { edges: ['AA1', 'BB1', 'CC1', 'DD1'] } },
      { id: 'opt2', label: 'AB, AD, A₁B₁', hoverHighlight: { edges: ['AA1', 'AB', 'AD', 'A1B1'] } },
      { id: 'opt3', label: 'BC, CD, B₁C₁', hoverHighlight: { edges: ['AA1', 'BC', 'CD', 'B1C1'] } },
      { id: 'opt4', label: 'BB₁, A₁D₁, CC₁', hoverHighlight: { edges: ['AA1', 'BB1', 'A1D1', 'CC1'] } },
    ],
    correctOptionId: 'opt1',
    initialHighlight: {
      edges: ['AA1'],
      vertices: ['A', 'A1'],
    },
    solvedHighlight: {
      edges: ['AA1', 'BB1', 'CC1', 'DD1'],
    },
    explanation:
      'В прямоугольном параллелепипеде четыре боковых ребра AA₁, BB₁, CC₁ и DD₁ параллельны друг другу, равны по длине и перпендикулярны основаниям.',
  },
  {
    id: 'el-3',
    title: 'Противоположная грань',
    prompt: 'Какая грань является противоположной и равной левой боковой грани ABB₁A₁?',
    options: [
      { id: 'opt1', label: 'ABCD', hoverHighlight: { faces: ['left', 'bottom'] } },
      { id: 'opt2', label: 'ADD₁A₁', hoverHighlight: { faces: ['left', 'front'] } },
      { id: 'opt3', label: 'CDD₁C₁', hoverHighlight: { faces: ['left', 'right'] } },
      { id: 'opt4', label: 'BCC₁B₁', hoverHighlight: { faces: ['left', 'back'] } },
    ],
    correctOptionId: 'opt3',
    initialHighlight: {
      faces: ['left'],
    },
    solvedHighlight: {
      faces: ['left', 'right'],
    },
    explanation:
      'Грань ABB₁A₁ — левая боковая грань. Напротив неё расположена правая боковая грань CDD₁C₁. Противоположные грани параллелепипеда параллельны и равны.',
  },
  {
    id: 'el-4',
    title: 'Рёбра, перпендикулярные основанию',
    prompt: 'Какие рёбра выходят из верхнего основания A₁B₁C₁D₁ и перпендикулярны нижнему основанию ABCD?',
    options: [
      { id: 'opt1', label: 'A₁B₁, B₁C₁, C₁D₁, A₁D₁', hoverHighlight: { faces: ['bottom'], edges: ['A1B1', 'B1C1', 'D1C1', 'A1D1'] } },
      { id: 'opt2', label: 'AA₁, BB₁, CC₁, DD₁', hoverHighlight: { faces: ['bottom'], edges: ['AA1', 'BB1', 'CC1', 'DD1'] } },
      { id: 'opt3', label: 'AB, BC, CD, AD', hoverHighlight: { faces: ['bottom'], edges: ['AB', 'BC', 'DC', 'AD'] } },
      { id: 'opt4', label: 'AC₁, BD₁, CA₁, DB₁', hoverHighlight: { faces: ['bottom'], diagonals: [{ from: 'A', to: 'C1', color: 'rose' }] } },
    ],
    correctOptionId: 'opt2',
    initialHighlight: {
      faces: ['bottom'],
    },
    solvedHighlight: {
      faces: ['bottom'],
      edges: ['AA1', 'BB1', 'CC1', 'DD1'],
    },
    explanation:
      'Так как параллелепипед прямоугольный, все его боковые рёбра AA₁, BB₁, CC₁, DD₁ перпендикулярны плоскости основания ABCD.',
  },
  {
    id: 'el-5',
    title: 'Диагональ боковой грани',
    prompt: 'Какой отрезок является диагональю передней грани ADD₁A₁?',
    options: [
      { id: 'opt1', label: 'BD₁', hoverHighlight: { faces: ['front'], diagonals: [{ from: 'B', to: 'D1', color: 'rose' }] } },
      { id: 'opt2', label: 'AD₁', hoverHighlight: { faces: ['front'], diagonals: [{ from: 'A', to: 'D1', color: 'emerald' }] } },
      { id: 'opt3', label: 'AC', hoverHighlight: { faces: ['front'], diagonals: [{ from: 'A', to: 'C', color: 'violet' }] } },
      { id: 'opt4', label: 'B₁C', hoverHighlight: { faces: ['front'], diagonals: [{ from: 'B1', to: 'C', color: 'violet' }] } },
    ],
    correctOptionId: 'opt2',
    initialHighlight: {
      faces: ['front'],
    },
    solvedHighlight: {
      faces: ['front'],
      diagonals: [{ from: 'A', to: 'D1', color: 'emerald' }],
    },
    explanation:
      'Вершины A и D₁ лежат в одной передней грани ADD₁A₁ и не соединены ребром, значит AD₁ (как и A₁D) — диагональ этой грани.',
  },
  {
    id: 'el-6',
    title: 'Противоположная вершина',
    prompt: 'Какая вершина соединяется с вершиной B пространственной диагональю параллелепипеда?',
    options: [
      { id: 'D', label: 'Вершина D', hoverHighlight: { vertices: ['B', 'D'], diagonals: [{ from: 'B', to: 'D', color: 'violet' }] } },
      { id: 'B1', label: 'Вершина B₁', hoverHighlight: { vertices: ['B', 'B1'], edges: ['BB1'] } },
      { id: 'D1', label: 'Вершина D₁', hoverHighlight: { vertices: ['B', 'D1'], diagonals: [{ from: 'B', to: 'D1', color: 'rose' }] } },
      { id: 'C1', label: 'Вершина C₁', hoverHighlight: { vertices: ['B', 'C1'], diagonals: [{ from: 'B', to: 'C1', color: 'violet' }] } },
    ],
    correctOptionId: 'D1',
    initialHighlight: {
      vertices: ['B'],
    },
    solvedHighlight: {
      vertices: ['B', 'D1'],
      diagonals: [{ from: 'B', to: 'D1', color: 'emerald' }],
    },
    explanation:
      'Вершина B находится в нижнем основании слева сзади, поэтому противоположная ей вершина в верхнем основании справа спереди — это D₁. Отрезок BD₁ — пространственная диагональ.',
  },
];

export const FILL_BLANK_QUESTIONS: FillBlankQuestion[] = [
  {
    id: 'fb-1',
    title: 'Форма и свойства граней',
    segments: [
      { type: 'text', content: 'Прямоугольный параллелепипед — это фигура, у которой все шесть граней являются ' },
      { type: 'blank', blankIndex: 0 },
      { type: 'text', content: ', а любые две противоположные грани ' },
      { type: 'blank', blankIndex: 1 },
      { type: 'text', content: '.' },
    ],
    blanks: [
      { correctWord: 'прямоугольниками', hint: 'Четырёхугольники с прямыми углами' },
      { correctWord: 'равны и параллельны', hint: 'Совпадают по размерам и не пересекаются' },
    ],
    wordBank: ['прямоугольниками', 'равны и параллельны', 'треугольниками', 'перпендикулярны'],
    initialHighlight: { faces: ['front', 'back'] },
    explanation:
      'По определению, все 6 граней прямоугольного параллелепипеда — прямоугольники, а противоположные грани равны и лежат в параллельных плоскостях.',
  },
  {
    id: 'fb-2',
    title: 'Боковые рёбра и двугранные углы',
    segments: [
      { type: 'text', content: 'Боковые рёбра прямоугольного параллелепипеда ' },
      { type: 'blank', blankIndex: 0 },
      { type: 'text', content: ' плоскости основания и ' },
      { type: 'blank', blankIndex: 1 },
      { type: 'text', content: ' между собой. Все двугранные углы при рёбрах — ' },
      { type: 'blank', blankIndex: 2 },
      { type: 'text', content: '.' },
    ],
    blanks: [
      { correctWord: 'перпендикулярны', hint: 'Образуют угол 90° с основанием' },
      { correctWord: 'равны', hint: 'Имеют одинаковую длину' },
      { correctWord: 'прямые', hint: 'Равны 90°' },
    ],
    wordBank: ['перпендикулярны', 'равны', 'прямые', 'параллельны', 'острые'],
    initialHighlight: { edges: ['AA1', 'BB1', 'CC1', 'DD1'], faces: ['bottom'] },
    explanation:
      'Все боковые рёбра прямого параллелепипеда перпендикулярны основаниям и равны высоте c, а все углы между смежными гранями равны 90°.',
  },
  {
    id: 'fb-3',
    title: 'Свойства диагоналей',
    segments: [
      { type: 'text', content: 'Все четыре диагонали прямоугольного параллелепипеда ' },
      { type: 'blank', blankIndex: 0 },
      { type: 'text', content: ' по длине и в точке пересечения ' },
      { type: 'blank', blankIndex: 1 },
      { type: 'text', content: '.' },
    ],
    blanks: [
      { correctWord: 'равны', hint: 'Имеют одну и ту же длину d' },
      { correctWord: 'делятся пополам', hint: 'Точка пересечения — центр симметрии' },
    ],
    wordBank: ['равны', 'делятся пополам', 'перпендикулярны', 'не пересекаются'],
    initialHighlight: {
      diagonals: [
        { from: 'A', to: 'C1', color: 'rose' },
        { from: 'B', to: 'D1', color: 'violet' },
      ],
    },
    explanation:
      'В прямоугольном параллелепипеде все 4 диагонали пересекаются в одной точке (центре симметрии), делятся в ней пополам и имеют равную длину.',
  },
  {
    id: 'fb-4',
    title: 'Теорема о квадрате диагонали',
    segments: [
      { type: 'text', content: 'Квадрат диагонали прямоугольного параллелепипеда равен ' },
      { type: 'blank', blankIndex: 0 },
      { type: 'text', content: ' трёх его ' },
      { type: 'blank', blankIndex: 1 },
      { type: 'text', content: ': d² = a² + b² + c².' },
    ],
    blanks: [
      { correctWord: 'сумме квадратов', hint: 'a² + b² + c²' },
      { correctWord: 'измерений', hint: 'Длины, ширины и высоты' },
    ],
    wordBank: ['сумме квадратов', 'измерений', 'произведению', 'диагоналей граней'],
    initialHighlight: {
      edges: ['AD', 'DC', 'CC1'],
      diagonals: [{ from: 'A', to: 'C1', color: 'rose' }],
    },
    explanation:
      'Длины трёх рёбер, выходящих из одной вершины (длину, ширину и высоту), называют измерениями. По теореме Пифагора дважды: d² = a² + b² + c².',
  },
];

export const COUNTING_QUESTIONS: CountingQuestion[] = [
  {
    id: 'cnt-1',
    title: 'Основные элементы параллелепипеда',
    prompt: 'Сколько вершин, рёбер и граней имеет обычный прямоугольный параллелепипед?',
    options: [
      { id: 'a', label: '6 вершин, 12 рёбер, 8 граней' },
      { id: 'b', label: '8 вершин, 12 рёбер, 6 граней' },
      { id: 'c', label: '8 вершин, 10 рёбер, 6 граней' },
      { id: 'd', label: '12 вершин, 8 рёбер, 6 граней' },
    ],
    correctOptionId: 'b',
    initialHighlight: {
      vertices: ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'],
    },
    solvedHighlight: {
      vertices: ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'],
      faces: ['top', 'front', 'right'],
    },
    explanation:
      'У прямоугольного параллелепипеда 4 вершины внизу и 4 наверху (итого 8 вершин), по 4 ребра в основании, наверху и боковых (итого 12 рёбер) и 6 граней (верх, низ и 4 боковые).',
  },
  {
    id: 'cnt-2',
    title: 'Диагонали граней и фигуры',
    prompt: 'Сколько всего пространственных диагоналей и сколько диагоналей граней у прямоугольного параллелепипеда?',
    options: [
      { id: 'a', label: '4 пространственные и 12 диагоналей граней' },
      { id: 'b', label: '2 пространственные и 6 диагоналей граней' },
      { id: 'c', label: '4 пространственные и 6 диагоналей граней' },
      { id: 'd', label: '8 пространственных и 12 диагоналей граней' },
    ],
    correctOptionId: 'a',
    initialHighlight: {
      diagonals: [
        { from: 'A', to: 'C1', color: 'rose' },
        { from: 'B', to: 'D1', color: 'rose' },
        { from: 'A', to: 'D1', color: 'violet' },
      ],
    },
    solvedHighlight: {
      diagonals: [
        { from: 'A', to: 'C1', color: 'rose' },
        { from: 'B', to: 'D1', color: 'rose' },
        { from: 'C', to: 'A1', color: 'rose' },
        { from: 'D', to: 'B1', color: 'rose' },
      ],
    },
    explanation:
      'У параллелепипеда 4 пространственные диагонали (AC₁, BD₁, CA₁, DB₁). В каждой из 6 прямоугольных граней по 2 диагонали, значит диагоналей граней: 6 × 2 = 12.',
  },
  {
    id: 'cnt-3',
    title: 'Спиленные вершины: сколько стало граней?',
    prompt:
      'Все 8 вершин прямоугольного параллелепипеда спилили так, что плоскости срезов не пересекаются (посмотрите на 3D-модель слева). Сколько граней стало у многогранника?',
    isTruncatedTask: true,
    options: [
      { id: 'a', label: '12 граней' },
      { id: 'b', label: '14 граней' },
      { id: 'c', label: '16 граней' },
      { id: 'd', label: '18 граней' },
    ],
    correctOptionId: 'b',
    initialHighlight: {
      truncatedMode: true,
      truncatedHighlight: 'cutFaces',
    },
    solvedHighlight: {
      truncatedMode: true,
      truncatedHighlight: 'cutFaces',
    },
    explanation:
      '6 исходных граней остались (превратившись из прямоугольников в восьмиугольники), а вместо каждой из 8 спиленных вершин появилась 1 новая треугольная грань. Итого: 6 + 8 = 14 граней!',
  },
  {
    id: 'cnt-4',
    title: 'Спиленные вершины: сколько стало вершин?',
    prompt:
      'У того же многогранника со спиленными вершинами подсчитайте общее количество вершин.',
    isTruncatedTask: true,
    options: [
      { id: 'a', label: '16 вершин' },
      { id: 'b', label: '20 вершин' },
      { id: 'c', label: '24 вершины' },
      { id: 'd', label: '32 вершины' },
    ],
    correctOptionId: 'c',
    initialHighlight: {
      truncatedMode: true,
      truncatedHighlight: 'vertices',
    },
    solvedHighlight: {
      truncatedMode: true,
      truncatedHighlight: 'vertices',
    },
    explanation:
      'В каждой из 8 исходных вершин сходились 3 ребра. При спиливании угла на этих трёх рёбрах появляются 3 новые вершины треугольного среза. Значит, всего вершин стало: 8 × 3 = 24.',
  },
  {
    id: 'cnt-5',
    title: 'Спиленные вершины: сколько стало рёбер?',
    prompt:
      'Сколько рёбер стало у прямоугольного параллелепипеда после спиливания всех 8 вершин?',
    isTruncatedTask: true,
    options: [
      { id: 'a', label: '24 ребра' },
      { id: 'b', label: '32 ребра' },
      { id: 'c', label: '36 рёбер' },
      { id: 'd', label: '48 рёбер' },
    ],
    correctOptionId: 'c',
    initialHighlight: {
      truncatedMode: true,
      truncatedHighlight: 'cutEdges',
    },
    solvedHighlight: {
      truncatedMode: true,
      truncatedHighlight: 'cutEdges',
    },
    explanation:
      '12 исходных рёбер укоротились, но сохранились. При каждом из 8 спилов добавились 3 ребра треугольной грани. Всего: 12 + 8 × 3 = 36 рёбер. Проверим формулу Эйлера: В − Р + Г = 24 − 36 + 14 = 2!',
  },
];

export const CALCULATION_QUESTIONS: CalculationQuestion[] = [
  {
    id: 'calc-1',
    title: 'Диагональ параллелепипеда (целый ответ)',
    formulaHint: 'd = √(a² + b² + c²)',
    prompt: 'Измерения прямоугольного параллелепипеда равны a = 2 см, b = 3 см, c = 6 см. Найдите длину его диагонали AC₁.',
    given: { a: 2, b: 3, c: 6, unit: 'см' },
    targetType: 'diagonal',
    options: [
      { id: '5', label: '5 см' },
      { id: '7', label: '7 см' },
      { id: 'sqrt38', label: '√38 см' },
      { id: '11', label: '11 см' },
    ],
    correctOptionId: '7',
    initialHighlight: {
      dimensions: { a: '2 см', b: '3 см', c: '6 см' },
      boxScale: { a: 1.0, b: 1.15, c: 1.5 },
      diagonals: [{ from: 'A', to: 'C1', color: 'rose' }],
    },
    solvedHighlight: {
      dimensions: { a: '2 см', b: '3 см', c: '6 см' },
      boxScale: { a: 1.0, b: 1.15, c: 1.5 },
      diagonals: [{ from: 'A', to: 'C1', color: 'emerald' }],
    },
    explanation:
      'd = √(2² + 3² + 6²) = √(4 + 9 + 36) = √49 = 7 см.',
  },
  {
    id: 'calc-2',
    title: 'Диагональ с квадратным корнем',
    formulaHint: 'd = √(a² + b² + c²)',
    prompt: 'Даны измерения: a = 3 см, b = 4 см, c = 5 см. Чему равна диагональ прямоугольного параллелепипеда?',
    given: { a: 3, b: 4, c: 5, unit: 'см' },
    targetType: 'diagonal',
    options: [
      { id: '5sqrt2', label: '5√2 см' },
      { id: '5sqrt3', label: '5√3 см' },
      { id: '10', label: '10 см' },
      { id: '2sqrt10', label: '2√10 см' },
    ],
    correctOptionId: '5sqrt2',
    initialHighlight: {
      dimensions: { a: '3 см', b: '4 см', c: '5 см' },
      boxScale: { a: 1.2, b: 1.0, c: 1.35 },
      diagonals: [{ from: 'A', to: 'C1', color: 'rose' }],
    },
    solvedHighlight: {
      dimensions: { a: '3 см', b: '4 см', c: '5 см' },
      boxScale: { a: 1.2, b: 1.0, c: 1.35 },
      diagonals: [{ from: 'A', to: 'C1', color: 'emerald' }],
    },
    explanation:
      'd = √(3² + 4² + 5²) = √(9 + 16 + 25) = √50 = √(25 · 2) = 5√2 см.',
  },
  {
    id: 'calc-3',
    title: 'Площадь боковой поверхности',
    formulaHint: 'Sбок = 2(a + b) · c',
    prompt: 'В прямоугольном параллелепипеде стороны основания a = 5 см и b = 3 см, а высота c = 4 см. Найдите площадь боковой поверхности.',
    given: { a: 5, b: 3, c: 4, unit: 'см' },
    targetType: 'lateralArea',
    options: [
      { id: '32', label: '32 см²' },
      { id: '60', label: '60 см²' },
      { id: '64', label: '64 см²' },
      { id: '94', label: '94 см²' },
    ],
    correctOptionId: '64',
    initialHighlight: {
      dimensions: { a: '5 см', b: '3 см', c: '4 см' },
      boxScale: { a: 1.55, b: 0.95, c: 1.15 },
      faces: ['front', 'right', 'left', 'back'],
    },
    solvedHighlight: {
      dimensions: { a: '5 см', b: '3 см', c: '4 см' },
      boxScale: { a: 1.55, b: 0.95, c: 1.15 },
      faces: ['front', 'right', 'left', 'back'],
    },
    explanation:
      'Боковая поверхность состоит из 4 боковых граней: Sбок = Pосн · c = 2 · (5 + 3) · 4 = 16 · 4 = 64 см².',
  },
  {
    id: 'calc-4',
    title: 'Площадь полной поверхности',
    formulaHint: 'Sполн = 2(ab + bc + ac)',
    prompt: 'Найдите площадь полной поверхности прямоугольного параллелепипеда с измерениями a = 4 дм, b = 2 дм, c = 3 дм.',
    given: { a: 4, b: 2, c: 3, unit: 'дм' },
    targetType: 'totalArea',
    options: [
      { id: '24', label: '24 дм²' },
      { id: '26', label: '26 дм²' },
      { id: '36', label: '36 дм²' },
      { id: '52', label: '52 дм²' },
    ],
    correctOptionId: '52',
    initialHighlight: {
      dimensions: { a: '4 дм', b: '2 дм', c: '3 дм' },
      boxScale: { a: 1.5, b: 0.85, c: 1.15 },
      faces: ['top', 'front', 'right', 'bottom', 'left', 'back'],
    },
    solvedHighlight: {
      dimensions: { a: '4 дм', b: '2 дм', c: '3 дм' },
      boxScale: { a: 1.5, b: 0.85, c: 1.15 },
      faces: ['top', 'front', 'right', 'bottom', 'left', 'back'],
    },
    explanation:
      'Sполн = 2 · (4·2 + 2·3 + 4·3) = 2 · (8 + 6 + 12) = 2 · 26 = 52 дм².',
  },
  {
    id: 'calc-5',
    title: 'Объём параллелепипеда',
    formulaHint: 'V = a · b · c',
    prompt: 'Вычислите объём прямоугольного параллелепипеда, если его длина a = 6 см, ширина b = 4 см, высота c = 5 см.',
    given: { a: 6, b: 4, c: 5, unit: 'см' },
    targetType: 'volume',
    options: [
      { id: '100', label: '100 см³' },
      { id: '120', label: '120 см³' },
      { id: '148', label: '148 см³' },
      { id: '60', label: '60 см³' },
    ],
    correctOptionId: '120',
    initialHighlight: {
      dimensions: { a: '6 см', b: '4 см', c: '5 см' },
      boxScale: { a: 1.55, b: 1.0, c: 1.2 },
      faces: ['bottom', 'top', 'front', 'right'],
    },
    solvedHighlight: {
      dimensions: { a: '6 см', b: '4 см', c: '5 см' },
      boxScale: { a: 1.55, b: 1.0, c: 1.2 },
      faces: ['bottom', 'top', 'front', 'right'],
    },
    explanation:
      'Объём прямоугольного параллелепипеда равен произведению трёх его измерений: V = 6 · 4 · 5 = 120 см³.',
  },
  {
    id: 'calc-6',
    title: 'Иррациональная диагональ',
    formulaHint: 'd = √(a² + b² + c²)',
    prompt: 'Измерения параллелепипеда равны a = 2 м, b = 3 м, c = 4 м. Найдите длину диагонали.',
    given: { a: 2, b: 3, c: 4, unit: 'м' },
    targetType: 'diagonal',
    options: [
      { id: 'sqrt29', label: '√29 м' },
      { id: 'sqrt24', label: '2√6 м' },
      { id: '9', label: '9 м' },
      { id: '3sqrt3', label: '3√3 м' },
    ],
    correctOptionId: 'sqrt29',
    initialHighlight: {
      dimensions: { a: '2 м', b: '3 м', c: '4 м' },
      boxScale: { a: 1.05, b: 1.2, c: 1.4 },
      diagonals: [{ from: 'A', to: 'C1', color: 'rose' }],
    },
    solvedHighlight: {
      dimensions: { a: '2 м', b: '3 м', c: '4 м' },
      boxScale: { a: 1.05, b: 1.2, c: 1.4 },
      diagonals: [{ from: 'A', to: 'C1', color: 'emerald' }],
    },
    explanation:
      'd = √(2² + 3² + 4²) = √(4 + 9 + 16) = √29 м. Так как 29 — простое число, корень не упрощается.',
  },
];

export const EQUATION_QUESTIONS: EquationQuestion[] = [
  {
    id: 'eq-1',
    title: 'Задача с объёмом',
    prompt:
      'Длина прямоугольного параллелепипеда в 2 раза больше ширины, а высота в 3 раза больше ширины. Объём параллелепипеда равен 48 см³. Обозначим ширину через x.',
    step1Label: 'Шаг 1. Выберите уравнение по условию задачи:',
    equationOptions: [
      { id: 'e1', label: 'x + 2x + 3x = 48' },
      { id: 'e2', label: 'x · 2x · 3x = 48' },
      { id: 'e3', label: '2(x · 2x + 2x · 3x + x · 3x) = 48' },
      { id: 'e4', label: 'x² + (2x)² + (3x)² = 48' },
    ],
    correctEquationId: 'e2',
    step2Label: 'Шаг 2. Найдите ширину x:',
    valueOptions: [
      { id: 'v1', label: 'x = 2 см' },
      { id: 'v2', label: 'x = 3 см' },
      { id: 'v3', label: 'x = 4 см' },
      { id: 'v4', label: 'x = 8 см' },
    ],
    correctValueId: 'v1',
    initialHighlight: {
      dimensions: { a: '2x', b: 'x', c: '3x' },
      boxScale: { a: 1.35, b: 0.72, c: 1.55 },
      faces: ['front', 'right', 'top'],
    },
    explanation:
      'Ширина равна x, длина — 2x, высота — 3x. Объём V = a·b·c, значит x · 2x · 3x = 48, то есть 6x³ = 48, откуда x³ = 8 и ширина x = 2 см.',
  },
  {
    id: 'eq-2',
    title: 'Сумма длин всех рёбер',
    prompt:
      'Длина параллелепипеда в 2 раза больше ширины, а высота в 3 раза больше ширины. Сумма длин всех его рёбер равна 72 см. Ширина обозначена за x.',
    step1Label: 'Шаг 1. Выберите верное уравнение:',
    equationOptions: [
      { id: 'e1', label: 'x + 2x + 3x = 72' },
      { id: 'e2', label: '2 · (x + 2x + 3x) = 72' },
      { id: 'e3', label: '4 · (x + 2x + 3x) = 72' },
      { id: 'e4', label: '6 · (x + 2x + 3x) = 72' },
    ],
    correctEquationId: 'e3',
    step2Label: 'Шаг 2. Найдите высоту параллелепипеда (3x):',
    valueOptions: [
      { id: 'v1', label: '3 см' },
      { id: 'v2', label: '6 см' },
      { id: 'v3', label: '9 см' },
      { id: 'v4', label: '12 см' },
    ],
    correctValueId: 'v3',
    initialHighlight: {
      dimensions: { a: '2x', b: 'x', c: '3x' },
      boxScale: { a: 1.35, b: 0.72, c: 1.55 },
      edges: ['AD', 'DC', 'DD1', 'AA1', 'AB', 'BC', 'BB1', 'CC1', 'A1D1', 'D1C1', 'A1B1', 'B1C1'],
    },
    explanation:
      'У параллелепипеда по 4 равных ребра каждого измерения, поэтому сумма всех 12 рёбер равна 4(x + 2x + 3x) = 72. Получаем 24x = 72, x = 3 см. Высота равна 3x = 9 см.',
  },
  {
    id: 'eq-3',
    title: 'Задача через диагональ',
    prompt:
      'Длина и высота прямоугольного параллелепипеда в 2 раза больше его ширины x, а диагональ равна 12 см.',
    step1Label: 'Шаг 1. Выберите уравнение по теореме о диагонали:',
    equationOptions: [
      { id: 'e1', label: 'x + 2x + 2x = 12' },
      { id: 'e2', label: 'x² + (2x)² + (2x)² = 12²' },
      { id: 'e3', label: 'x² + 2x² + 2x² = 12' },
      { id: 'e4', label: 'x · 2x · 2x = 12²' },
    ],
    correctEquationId: 'e2',
    step2Label: 'Шаг 2. Найдите длину параллелепипеда (2x):',
    valueOptions: [
      { id: 'v1', label: '4 см' },
      { id: 'v2', label: '6 см' },
      { id: 'v3', label: '8 см' },
      { id: 'v4', label: '4√2 см' },
    ],
    correctValueId: 'v3',
    initialHighlight: {
      dimensions: { a: '2x', b: 'x', c: '2x' },
      boxScale: { a: 1.4, b: 0.75, c: 1.35 },
      diagonals: [{ from: 'A', to: 'C1', color: 'rose' }],
    },
    explanation:
      'Измерения: x, 2x и 2x. По формуле d² = a² + b² + c² имеем x² + 4x² + 4x² = 144, то есть 9x² = 144, x² = 16, x = 4 см. Тогда длина равна 2x = 8 см.',
  },
  {
    id: 'eq-4',
    title: 'Площадь полной поверхности',
    prompt:
      'Длина в 3 раза больше ширины, а высота в 2 раза больше ширины x. Площадь полной поверхности равна 198 см².',
    step1Label: 'Шаг 1. Выберите верное уравнение:',
    equationOptions: [
      { id: 'e1', label: '2 · (x·3x + 3x·2x + x·2x) = 198' },
      { id: 'e2', label: 'x·3x + 3x·2x + x·2x = 198' },
      { id: 'e3', label: '2 · (x + 3x) · 2x = 198' },
      { id: 'e4', label: 'x · 3x · 2x = 198' },
    ],
    correctEquationId: 'e1',
    step2Label: 'Шаг 2. Найдите объём этого параллелепипеда:',
    valueOptions: [
      { id: 'v1', label: '54 см³' },
      { id: 'v2', label: '108 см³' },
      { id: 'v3', label: '162 см³' },
      { id: 'v4', label: '216 см³' },
    ],
    correctValueId: 'v3',
    initialHighlight: {
      dimensions: { a: '3x', b: 'x', c: '2x' },
      boxScale: { a: 1.65, b: 0.65, c: 1.15 },
      faces: ['top', 'front', 'right'],
    },
    explanation:
      'Sполн = 2(x·3x + 3x·2x + x·2x) = 2(3x² + 6x² + 2x²) = 22x². Из уравнения 22x² = 198 получаем x² = 9, x = 3 см. Размеры: 9 см, 3 см, 6 см. Объём V = 9 · 3 · 6 = 162 см³.',
  },
];

export const FORMULA_CARDS: FormulaCard[] = [
  {
    id: 'f-diag',
    title: 'Диагональ параллелепипеда',
    formula: 'd² = a² + b² + c²\nd = √(a² + b² + c²)',
    description: 'Квадрат диагонали равен сумме квадратов трёх измерений (длины a, ширины b, высоты c).',
    accent: 'rose',
  },
  {
    id: 'f-sbot',
    title: 'Площадь боковой поверхности',
    formula: 'Sбок = Pосн · c = 2(a + b)c',
    description: 'Сумма площадей четырёх боковых граней (периметр основания умножить на высоту).',
    accent: 'sky',
  },
  {
    id: 'f-sfull',
    title: 'Площадь полной поверхности',
    formula: 'Sполн = 2(ab + bc + ac)',
    description: 'Сумма площадей всех шести прямоугольных граней параллелепипеда.',
    accent: 'emerald',
  },
  {
    id: 'f-vol',
    title: 'Объём параллелепипеда',
    formula: 'V = Sосн · c = a · b · c',
    description: 'Произведение длины, ширины и высоты прямоугольного параллелепипеда.',
    accent: 'amber',
  },
  {
    id: 'f-edges',
    title: 'Сумма рёбер и формула Эйлера',
    formula: 'L = 4(a + b + c)\nВ − Р + Г = 2',
    description: 'Всего 12 рёбер (по 4 каждого измерения). Для любого выпуклого многогранника В − Р + Г = 2.',
    accent: 'violet',
  },
];
