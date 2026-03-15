export type QuestionSubtype =
  | "number_reading"
  | "place_value"
  | "multiplication_meaning"
  | "division_basic"
  | "length_compare"
  | "clock_reading"
  | "pattern"
  | "table_sum"
  | "comparison_word_problem"
  | "missing_number"
  | "block_stack"
  | "speech_bubble_relation"
  | "survey_graph"
  | "shape_concept"
  | "table_missing"
  | "number_line";

export type QuestionVisual =
  | { kind: "none" }
  | { kind: "digits"; value: number }
  | { kind: "clock"; hour: number; minute: number }
  | { kind: "pattern"; sequence: string[]; blankSymbol: string }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "compareBars"; leftLabel: string; rightLabel: string; leftValue: number; rightValue: number }
  | { kind: "blockOptions"; options: number[][]; answerIndex: number }
  | { kind: "speechBubbles"; speakers: { name: string; text: string }[] }
  | { kind: "surveyGraph"; labels: string[]; values: number[] }
  | { kind: "shape"; shape: "triangle" | "rectangle" | "circle"; sides?: number; vertices?: number }
  | { kind: "numberLine"; start: number; end: number; step: number; highlight: number };

export type Question = {
  id: string;
  unit: string;
  subtype: QuestionSubtype;
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation: string[];
  similarHint: string;
  visual: QuestionVisual;
  points?: number;
};

export type GeneratorOptions = {
  count: number;
  subtypes: QuestionSubtype[];
};

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(items: T[]) {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

function makeChoices(correct: string, wrongs: string[]) {
  const uniqueWrongs = Array.from(new Set(wrongs.filter((item) => item !== correct))).slice(0, 3);
  const choices = shuffle([correct, ...uniqueWrongs]);
  return { choices, answerIndex: choices.indexOf(correct) };
}

function toKoreanNumber(n: number) {
  const ones = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
  const units = ["", "십", "백", "천"];
  const digits = String(n).split("").map(Number);
  const len = digits.length;

  return digits
    .map((digit, index) => {
      if (digit === 0) return "";
      const unit = units[len - index - 1];
      const one = digit === 1 && unit ? "" : ones[digit];
      return `${one}${unit}`;
    })
    .join("");
}

function generateNumberReading(index: number): Question {
  const value = randInt(1001, 9999);
  const correct = String(value);
  const digits = String(value).split("").map(Number);
  const wrongs = [
    `${digits[0]}${digits[1]}${digits[3]}${digits[2]}`,
    `${digits[0]}0${digits[1]}${digits[2]}`,
    `${digits[0]}${digits[2]}${digits[1]}${digits[3]}`,
  ];
  const { choices, answerIndex } = makeChoices(correct, wrongs);
  return {
    id: `q-${index}`,
    unit: "큰 수",
    subtype: "number_reading",
    prompt: `${toKoreanNumber(value)}를 바르게 나타낸 것을 고르세요.`,
    choices,
    answerIndex,
    explanation: [
      `${toKoreanNumber(value)}를 자리값에 맞게 쓰면 ${value}입니다.`,
      "천의 자리, 백의 자리, 십의 자리, 일의 자리를 차례대로 확인하면 됩니다.",
    ],
    similarHint: "숫자 자리만 바꾼 비슷한 큰 수 읽기 문제가 다시 생성됩니다.",
    visual: { kind: "digits", value },
    points: 1,
  };
}

function generatePlaceValue(index: number): Question {
  const value = randInt(1000, 9999);
  const pos = randInt(0, 3);
  const digits = String(value).split("").map(Number);
  const digit = digits[pos];
  const placeValues = [1000, 100, 10, 1];
  const correct = String(digit * placeValues[pos]);
  const wrongs = [String(digit), String(digit * 10), String(digit * 100), String(digit * 1000)].filter((v) => v !== correct);
  const { choices, answerIndex } = makeChoices(correct, wrongs);
  return {
    id: `q-${index}`,
    unit: "큰 수",
    subtype: "place_value",
    prompt: `숫자 ${value}에서 ${digit}이 나타내는 값을 고르세요.`,
    choices,
    answerIndex,
    explanation: [
      `${value}에서 ${digit}은 ${["천", "백", "십", "일"][pos]}의 자리에 있습니다.`,
      `따라서 ${digit}이 나타내는 값은 ${correct}입니다.`,
    ],
    similarHint: "같은 자리값 유형으로 숫자만 바뀐 문제가 다시 나옵니다.",
    visual: { kind: "digits", value },
    points: 1,
  };
}

function generateMultiplicationMeaning(index: number): Question {
  const a = randInt(2, 8);
  const b = randInt(2, 5);
  const correct = `${a}을(를) ${b}번 더한 것`;
  const wrongs = [`${b}을(를) ${a}번 뺀 것`, `${a}와 ${b}를 이어 쓴 것`, `${a + b}을(를) 1번 더한 것`];
  const { choices, answerIndex } = makeChoices(correct, wrongs);
  return {
    id: `q-${index}`,
    unit: "곱셈",
    subtype: "multiplication_meaning",
    prompt: `${a} × ${b}의 뜻으로 알맞은 것을 고르세요.`,
    choices,
    answerIndex,
    explanation: [
      `${a} × ${b}는 ${a}가 ${b}번 있는 것입니다.`,
      `즉 ${a}${Array.from({ length: b - 1 }, () => ` + ${a}`).join("")}처럼 생각할 수 있습니다.`,
    ],
    similarHint: "같은 곱셈 뜻 문제로 수만 바뀌어 다시 생성됩니다.",
    visual: { kind: "table", headers: ["묶음 수", "한 묶음 수"], rows: [[String(b), String(a)]] },
    points: 1,
  };
}

function generateDivisionBasic(index: number): Question {
  const people = randInt(2, 5);
  const each = randInt(3, 8);
  const total = people * each;
  const correct = `${each}개`;
  const wrongs = [`${each - 1}개`, `${each + 1}개`, `${people}개`];
  const { choices, answerIndex } = makeChoices(correct, wrongs);
  return {
    id: `q-${index}`,
    unit: "나눗셈",
    subtype: "division_basic",
    prompt: `사탕 ${total}개를 ${people}명에게 똑같이 나누어 주면 한 명당 몇 개씩 받나요?`,
    choices,
    answerIndex,
    explanation: [`${total} ÷ ${people} = ${each}입니다.`, "똑같이 나누어 줄 때는 나눗셈을 사용합니다."],
    similarHint: "사탕 수와 사람 수만 달라진 같은 나눗셈 문제가 나옵니다.",
    visual: { kind: "table", headers: ["전체", "사람 수"], rows: [[`${total}개`, `${people}명`]] },
    points: 1,
  };
}

function generateLengthCompare(index: number): Question {
  const labels = ["리본", "연필", "끈", "막대"];
  const values = shuffle([randInt(81, 89), randInt(90, 99), 100, randInt(70, 80)]);
  const mapped = values.map((v, idx) => ({ label: labels[idx], display: v === 100 ? "1m" : `${v}cm`, value: v }));
  const correctItem = mapped.reduce((prev, current) => (current.value > prev.value ? current : prev));
  const { choices, answerIndex } = makeChoices(
    `${correctItem.label} ${correctItem.display}`,
    mapped.filter((item) => item.label !== correctItem.label).map((item) => `${item.label} ${item.display}`),
  );
  return {
    id: `q-${index}`,
    unit: "길이",
    subtype: "length_compare",
    prompt: "다음 중 가장 긴 것을 고르세요.",
    choices,
    answerIndex,
    explanation: ["1m는 100cm입니다.", "가장 큰 길이를 찾아 비교하면 됩니다."],
    similarHint: "cm와 m를 비교하는 길이 문제가 다시 생성됩니다.",
    visual: {
      kind: "compareBars",
      leftLabel: mapped[0].label,
      rightLabel: mapped[1].label,
      leftValue: mapped[0].value,
      rightValue: mapped[1].value,
    },
    points: 1,
  };
}

function formatKoreanTime(hour: number, minute: number) {
  return `${hour}시${minute === 0 ? "" : ` ${minute}분`}`;
}

function generateClockReading(index: number): Question {
  const hour = randInt(1, 11);
  const minute = randInt(0, 59);
  const nextHour = hour + 1 > 12 ? 1 : hour + 1;
  const correct = formatKoreanTime(hour, minute);
  const wrongs = [
    formatKoreanTime(nextHour, minute),
    formatKoreanTime(hour, (minute + 5) % 60),
    formatKoreanTime(hour, (minute + 55) % 60),
    formatKoreanTime(nextHour, (minute + 10) % 60),
  ];
  const { choices, answerIndex } = makeChoices(correct, wrongs);
  return {
    id: `q-${index}`,
    unit: "시각",
    subtype: "clock_reading",
    prompt: "시계가 나타내는 시각으로 알맞은 것을 고르세요.",
    choices,
    answerIndex,
    explanation: [
      `긴 바늘이 가리키는 눈금을 세어 ${minute}분을 찾습니다.`,
      minute === 0
        ? `짧은 바늘이 ${hour}을 가리키므로 ${correct}입니다.`
        : `짧은 바늘이 ${hour}와 ${nextHour} 사이에 있고, 긴 바늘이 ${minute}분을 나타내므로 ${correct}입니다.`,
    ],
    similarHint: "1분 단위까지 포함한 다양한 시각으로 문제가 생성됩니다.",
    visual: { kind: "clock", hour, minute },
    points: 1,
  };
}

function generatePattern(index: number): Question {
  const symbols = shuffle(["○", "△", "□", "☆"]);
  const patterns = [
    [symbols[0], symbols[1], symbols[1], symbols[2]],
    [symbols[0], symbols[0], symbols[1], symbols[2]],
    [symbols[0], symbols[1], symbols[2], symbols[1]],
  ];
  const basePattern = patterns[randInt(0, patterns.length - 1)];
  const sequence = [...basePattern, ...basePattern.slice(0, 2), "?"];
  const correct = basePattern[2];
  const wrongPool = symbols.filter((item) => item !== correct);
  const { choices, answerIndex } = makeChoices(correct, wrongPool);
  return {
    id: `q-${index}`,
    unit: "규칙 찾기",
    subtype: "pattern",
    prompt: "규칙을 찾아 빈칸에 들어갈 도형을 고르세요.",
    choices,
    answerIndex,
    explanation: [
      `${basePattern.join(", ")} 순서로 반복되는 규칙입니다.`,
      `앞의 규칙을 다시 이어 보면 빈칸에는 ${correct}가 들어갑니다.`,
    ],
    similarHint: "두세 개 도형이 섞여 반복되는 조금 더 어려운 규칙 문제가 다시 생성됩니다.",
    visual: { kind: "pattern", sequence, blankSymbol: "?" },
    points: 1,
  };
}

function generateTableSum(index: number): Question {
  const day1 = randInt(10, 29);
  const day2 = randInt(10, 29);
  const total = day1 + day2;
  const { choices, answerIndex } = makeChoices(`${total}개`, [`${total - 1}개`, `${total + 1}개`, `${Math.abs(day1 - day2)}개`]);
  return {
    id: `q-${index}`,
    unit: "자료와 표",
    subtype: "table_sum",
    prompt: "표를 보고 모두 몇 개인지 고르세요.",
    choices,
    answerIndex,
    explanation: ["모두 몇 개인지 묻는 문제이므로 더합니다.", `${day1} + ${day2} = ${total}입니다.`],
    similarHint: "표 읽기처럼 두 수를 합하는 유형으로 다시 생성됩니다.",
    visual: { kind: "table", headers: ["이름", "월요일", "화요일"], rows: [["민수", `${day1}개`, `${day2}개`]] },
    points: 1,
  };
}

function generateComparisonWordProblem(index: number): Question {
  const base = randInt(12, 35);
  const more = randInt(3, 9);
  const correctValue = base + more;
  const { choices, answerIndex } = makeChoices(`${correctValue}개`, [`${base - more}개`, `${base}개`, `${correctValue + 1}개`]);
  return {
    id: `q-${index}`,
    unit: "문장제",
    subtype: "comparison_word_problem",
    prompt: `지우는 색종이 ${base}장을 가지고 있고, 수아는 지우보다 ${more}장 더 많이 가지고 있습니다. 수아가 가진 색종이를 고르세요.`,
    choices,
    answerIndex,
    explanation: [`수아는 지우보다 ${more}장 더 많으므로 더합니다.`, `${base} + ${more} = ${correctValue}입니다.`],
    similarHint: "누구보다 몇 개 더 많거나 적은 문장제가 다시 생성됩니다.",
    visual: { kind: "compareBars", leftLabel: "지우", rightLabel: "수아", leftValue: base, rightValue: correctValue },
    points: 1,
  };
}

function generateMissingNumber(index: number): Question {
  const hidden = randInt(11, 39);
  const add = randInt(10, 29);
  const total = hidden + add;
  const { choices, answerIndex } = makeChoices(String(hidden), [String(hidden + 1), String(hidden - 1), String(total - 1)].filter((value) => Number(value) > 0));
  return {
    id: `q-${index}`,
    unit: "덧셈과 뺄셈",
    subtype: "missing_number",
    prompt: `어떤 수에 ${add}을 더했더니 ${total}가 되었습니다. 어떤 수를 고르세요.`,
    choices,
    answerIndex,
    explanation: [`어떤 수 + ${add} = ${total}입니다.`, `어떤 수는 ${total} - ${add} = ${hidden}입니다.`],
    similarHint: "빈칸에 알맞은 수를 찾는 비슷한 문제가 다시 생성됩니다.",
    visual: { kind: "table", headers: ["식"], rows: [[`□ + ${add} = ${total}`]] },
    points: 1,
  };
}

function buildBlockShape(widths: number[]) {
  return widths.map((width) => Math.max(1, Math.min(4, width)));
}

function generateBlockStack(index: number): Question {
  const base = randInt(1, 2);
  const leftAdd = randInt(1, 2);
  const correctShape = buildBlockShape([base + leftAdd, 1]);
  const optionShapes = shuffle([
    correctShape,
    buildBlockShape([base + leftAdd - 1, 1]),
    buildBlockShape([base + leftAdd, 2]),
    buildBlockShape([base, 1]),
  ]);
  const answerIndex = optionShapes.findIndex((shape) => JSON.stringify(shape) === JSON.stringify(correctShape));
  return {
    id: `q-${index}`,
    unit: "공간 감각",
    subtype: "block_stack",
    prompt: `블록을 ${base}개 놓고, 왼쪽에 ${leftAdd}개를 더 놓은 뒤 맨 위에 1개를 올렸습니다. 완성된 모양을 고르세요.`,
    choices: ["1번", "2번", "3번", "4번"],
    answerIndex,
    explanation: [
      `맨 아래 줄은 ${base + leftAdd}칸이 됩니다.`,
      "그 위에 블록 1개를 올리면 2층 모양이 됩니다.",
      "아래 줄의 칸 수와 위 줄의 칸 수를 함께 보면 정답을 찾을 수 있습니다.",
    ],
    similarHint: "블록 개수와 놓는 순서가 바뀐 비슷한 쌓기 문제가 다시 생성됩니다.",
    visual: { kind: "blockOptions", options: optionShapes, answerIndex },
    points: 1,
  };
}

function generateSpeechBubbleRelation(index: number): Question {
  const first = randInt(12, 20);
  const more = randInt(4, 9);
  const extra = randInt(10, 20);
  const second = first + more;
  const third = first + second + extra;
  const { choices, answerIndex } = makeChoices(`${third}개`, [`${first + second}개`, `${second + extra}개`, `${third - 1}개`]);
  return {
    id: `q-${index}`,
    unit: "문장제",
    subtype: "speech_bubble_relation",
    prompt: "말풍선을 읽고 아빠가 딴 복숭아 수를 고르세요.",
    choices,
    answerIndex,
    explanation: [
      `언니는 수아보다 ${more}개 더 많으므로 ${first} + ${more} = ${second}입니다.`,
      `수아와 언니를 더하면 ${first + second}개입니다.`,
      `아빠는 그보다 ${extra}개 더 많으므로 ${first + second} + ${extra} = ${third}입니다.`,
    ],
    similarHint: "숫자 관계만 바뀐 말풍선형 관계 문제로 다시 생성됩니다.",
    visual: {
      kind: "speechBubbles",
      speakers: [
        { name: "수아", text: `나는 ${first}개 땄어.` },
        { name: "언니", text: `나는 수아보다 ${more}개 더 땄어.` },
        { name: "아빠", text: `나는 둘을 더한 것보다 ${extra}개 더 땄어.` },
      ],
    },
    points: 1,
  };
}

function generateSurveyGraph(index: number): Question {
  const labels = ["사과", "바나나", "포도", "딸기"];
  const values = labels.map(() => randInt(2, 6));
  const maxValue = Math.max(...values);
  const correctLabel = labels[values.indexOf(maxValue)];
  const wrongs = labels.filter((label) => label !== correctLabel).slice(0, 3);
  const { choices, answerIndex } = makeChoices(correctLabel, wrongs);
  return {
    id: `q-${index}`,
    unit: "자료와 그래프",
    subtype: "survey_graph",
    prompt: "그래프를 보고 가장 많은 학생이 좋아하는 과일을 고르세요.",
    choices,
    answerIndex,
    explanation: ["막대가 가장 긴 과일을 찾습니다.", `${correctLabel}의 수가 가장 많으므로 정답은 ${correctLabel}입니다.`],
    similarHint: "항목과 수만 바뀐 조사 그래프 문제가 다시 생성됩니다.",
    visual: { kind: "surveyGraph", labels, values },
    points: 1,
  };
}

function generateShapeConcept(index: number): Question {
  const shape = shuffle([
    { kind: "triangle" as const, label: "삼각형", sides: 3, vertices: 3 },
    { kind: "rectangle" as const, label: "사각형", sides: 4, vertices: 4 },
    { kind: "circle" as const, label: "원", sides: 0, vertices: 0 },
  ])[0];
  const prompt = shape.kind === "circle" ? "그림을 보고 알맞은 도형 이름을 고르세요." : "그림을 보고 옳게 말한 것을 고르세요.";
  const correct = shape.kind === "circle" ? shape.label : `변이 ${shape.sides}개, 꼭짓점이 ${shape.vertices}개입니다.`;
  const wrongs =
    shape.kind === "circle"
      ? ["삼각형", "사각형", "오각형"]
      : [`변이 ${shape.sides + 1}개입니다.`, `꼭짓점이 ${Math.max(0, shape.vertices - 1)}개입니다.`, "변과 꼭짓점의 수가 다릅니다."];
  const { choices, answerIndex } = makeChoices(correct, wrongs);
  return {
    id: `q-${index}`,
    unit: "도형",
    subtype: "shape_concept",
    prompt,
    choices,
    answerIndex,
    explanation: [shape.kind === "circle" ? "원은 둥근 모양이며 변과 꼭짓점이 없습니다." : `${shape.label}은 변이 ${shape.sides}개이고 꼭짓점도 ${shape.vertices}개입니다.`],
    similarHint: "도형 종류만 바뀐 같은 개념 문제가 다시 생성됩니다.",
    visual: { kind: "shape", shape: shape.kind, sides: shape.sides, vertices: shape.vertices },
    points: 1,
  };
}

function generateTableMissing(index: number): Question {
  const a = randInt(11, 29);
  const b = randInt(11, 29);
  const total = a + b;
  const { choices, answerIndex } = makeChoices(String(b), [String(b - 1), String(b + 1), String(total)].filter((v) => Number(v) > 0));
  return {
    id: `q-${index}`,
    unit: "자료와 표",
    subtype: "table_missing",
    prompt: "표를 보고 빈칸에 들어갈 수를 고르세요.",
    choices,
    answerIndex,
    explanation: [`합계가 ${total}이고 월요일이 ${a}이므로 화요일은 ${total} - ${a} = ${b}입니다.`],
    similarHint: "표의 한 칸이 비어 있는 비슷한 문제가 다시 생성됩니다.",
    visual: { kind: "table", headers: ["이름", "월요일", "화요일", "합계"], rows: [["지우", String(a), "□", String(total)]] },
    points: 1,
  };
}

function generateNumberLine(index: number): Question {
  const start = randInt(0, 2) * 10;
  const step = 10;
  const highlight = start + step * randInt(2, 6);
  const end = start + 70;
  const { choices, answerIndex } = makeChoices(String(highlight), [String(highlight - 10), String(highlight + 10), String(highlight + 20)].filter((v) => Number(v) <= end));
  return {
    id: `q-${index}`,
    unit: "수 비교",
    subtype: "number_line",
    prompt: "수직선에서 ★가 가리키는 수를 고르세요.",
    choices,
    answerIndex,
    explanation: ["수직선은 10씩 커집니다.", `★는 ${highlight}를 가리킵니다.`],
    similarHint: "시작 수와 표시 위치가 바뀐 수직선 문제가 다시 생성됩니다.",
    visual: { kind: "numberLine", start, end, step, highlight },
    points: 1,
  };
}

const generators: Record<QuestionSubtype, (index: number) => Question> = {
  number_reading: generateNumberReading,
  place_value: generatePlaceValue,
  multiplication_meaning: generateMultiplicationMeaning,
  division_basic: generateDivisionBasic,
  length_compare: generateLengthCompare,
  clock_reading: generateClockReading,
  pattern: generatePattern,
  table_sum: generateTableSum,
  comparison_word_problem: generateComparisonWordProblem,
  missing_number: generateMissingNumber,
  block_stack: generateBlockStack,
  speech_bubble_relation: generateSpeechBubbleRelation,
  survey_graph: generateSurveyGraph,
  shape_concept: generateShapeConcept,
  table_missing: generateTableMissing,
  number_line: generateNumberLine,
};

export const subtypeOptions: { value: QuestionSubtype; label: string }[] = [
  { value: "number_reading", label: "큰 수 읽기" },
  { value: "place_value", label: "자리값" },
  { value: "multiplication_meaning", label: "곱셈의 뜻" },
  { value: "division_basic", label: "나눗셈 기초" },
  { value: "length_compare", label: "길이 비교" },
  { value: "clock_reading", label: "시각 읽기" },
  { value: "pattern", label: "규칙 찾기" },
  { value: "table_sum", label: "표 읽기" },
  { value: "comparison_word_problem", label: "비교 문장제" },
  { value: "missing_number", label: "빈칸 수 찾기" },
  { value: "block_stack", label: "블록 쌓기" },
  { value: "speech_bubble_relation", label: "말풍선 관계형" },
  { value: "survey_graph", label: "조사표/그래프" },
  { value: "shape_concept", label: "도형 개념" },
  { value: "table_missing", label: "표 빈칸 완성" },
  { value: "number_line", label: "수직선" },
];

export function generateQuestionSet(options: GeneratorOptions) {
  const pool = options.subtypes.length > 0 ? options.subtypes : subtypeOptions.map((item) => item.value);
  return Array.from({ length: options.count }, (_, index) => {
    const subtype = pool[index % pool.length];
    return generators[subtype](index + 1);
  });
}
