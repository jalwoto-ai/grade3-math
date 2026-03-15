"use client";

import { useMemo, useRef, useState } from "react";
import { generateQuestionSet, subtypeOptions, type Question, type QuestionSubtype, type QuestionVisual } from "@/lib/problem-generator";

const DEFAULT_TYPES: QuestionSubtype[] = [
  "number_reading",
  "clock_reading",
  "pattern",
  "block_stack",
  "speech_bubble_relation",
  "survey_graph",
  "shape_concept",
  "table_missing",
  "number_line",
];

const STORAGE_KEY = "grade3-math-saved-exams";

type SavedExam = {
  id: string;
  name: string;
  createdAt: string;
  questions: Question[];
};

function normalizeQuestion(question: Question, index?: number): Question {
  return {
    ...question,
    id: question.id || `q-${(index ?? 0) + 1}`,
    points: question.points ?? 1,
  };
}

function normalizeQuestions(items: Question[]) {
  return items.map((question, index) => normalizeQuestion(question, index));
}

function ClockVisual({ hour, minute }: { hour: number; minute: number }) {
  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;
  const displayLabel = `${hour}시${minute === 0 ? "" : ` ${minute}분`}`;

  return (
    <div className="visualBox flex flex-col items-center justify-center gap-3">
      <div className="clockFace relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-slate-400 bg-white shadow-inner">
        {Array.from({ length: 60 }, (_, index) => {
          const angle = index * 6;
          const isHourTick = index % 5 === 0;
          return (
            <div
              key={`tick-${index}`}
              className={`absolute left-1/2 top-1/2 origin-center rounded-full ${isHourTick ? "h-3.5 w-1 bg-slate-500" : "h-2 w-0.5 bg-slate-300"}`}
              style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-79px)` }}
            />
          );
        })}
        {Array.from({ length: 12 }, (_, index) => {
          const angle = (index + 1) * 30;
          return (
            <div
              key={index}
              className="absolute left-1/2 top-1/2 text-xs font-bold text-slate-600"
              style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-62px) rotate(-${angle}deg)` }}
            >
              {index + 1}
            </div>
          );
        })}
        <div className="absolute left-1/2 top-1/2" style={{ transform: `translate(-50%, -100%) rotate(${hourAngle}deg)`, transformOrigin: "bottom center" }}>
          <div className="clockHourHand h-12 w-1.5 rounded-full bg-slate-900" />
          <div className="mx-auto h-3 w-0.5 bg-slate-900/70" />
        </div>
        <div className="absolute left-1/2 top-1/2" style={{ transform: `translate(-50%, -100%) rotate(${minuteAngle}deg)`, transformOrigin: "bottom center" }}>
          <div className="clockMinuteHand h-[68px] w-1 rounded-full bg-rose-500" />
          <div className="mx-auto h-4 w-0.5 bg-rose-400/70" />
        </div>
        <div className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900" />
      </div>
      <div className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-500">시계 보기</div>
      <div className="sr-only">{displayLabel}</div>
    </div>
  );
}

function BlockShape({ rows }: { rows: number[] }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-end gap-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {[...rows].reverse().map((count, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-1.5">
          {Array.from({ length: count }, (_, cellIndex) => (
            <div key={cellIndex} className="mathBlock h-8 w-8 rounded-sm border border-indigo-300 bg-indigo-400" />
          ))}
        </div>
      ))}
    </div>
  );
}

function ShapeVisual({ shape }: { shape: Extract<QuestionVisual, { kind: "shape" }> }) {
  if (shape.shape === "triangle") {
    return <div className="mx-auto h-0 w-0 border-b-[90px] border-l-[60px] border-r-[60px] border-b-amber-400 border-l-transparent border-r-transparent" />;
  }
  if (shape.shape === "rectangle") {
    return <div className="mx-auto h-24 w-36 rounded-md border-4 border-sky-300 bg-sky-100" />;
  }
  return <div className="mx-auto h-28 w-28 rounded-full border-4 border-rose-300 bg-rose-100" />;
}

function NumberLineVisual({ line }: { line: Extract<QuestionVisual, { kind: "numberLine" }> }) {
  const ticks = Array.from({ length: (line.end - line.start) / line.step + 1 }, (_, index) => line.start + index * line.step);
  return (
    <div className="visualBox rounded-2xl border border-slate-200 bg-white p-5">
      <div className="relative px-2">
        <div className="absolute left-2 right-2 top-5 h-1 rounded-full bg-slate-300" />
        <div className="relative flex justify-between">
          {ticks.map((value) => (
            <div key={value} className="flex flex-col items-center gap-2">
              <div className={`text-lg ${value === line.highlight ? "font-bold text-amber-500" : "text-transparent"}`}>★</div>
              <div className="h-5 w-1 rounded-full bg-slate-500" />
              <div className="text-sm font-semibold text-slate-700">{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VisualRenderer({ visual }: { visual: QuestionVisual }) {
  if (visual.kind === "none") return null;
  if (visual.kind === "digits") {
    return <div className="visualBox flex flex-wrap items-center gap-3">{String(visual.value).split("").map((digit, index) => <div key={`${digit}-${index}`} className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-indigo-200 bg-indigo-50 text-xl font-bold text-indigo-700">{digit}</div>)}</div>;
  }
  if (visual.kind === "clock") return <ClockVisual hour={visual.hour} minute={visual.minute} />;
  if (visual.kind === "pattern") {
    return <div className="visualBox flex flex-wrap items-center gap-3">{visual.sequence.map((item, index) => <div key={`${item}-${index}`} className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl font-bold ${item === visual.blankSymbol ? "border-amber-300 bg-amber-50 text-amber-700" : "border-slate-200 bg-white text-slate-800"}`}>{item}</div>)}</div>;
  }
  if (visual.kind === "table") {
    return <div className="visualBox overflow-hidden rounded-2xl border border-slate-200 bg-white"><table className="w-full border-collapse text-sm"><thead><tr className="bg-slate-100">{visual.headers.map((header) => <th key={header} className="border-b border-slate-200 px-4 py-3 text-left font-bold text-slate-700">{header}</th>)}</tr></thead><tbody>{visual.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={`${rowIndex}-${cellIndex}`} className="border-b border-slate-100 px-4 py-3 text-slate-700">{cell}</td>)}</tr>)}</tbody></table></div>;
  }
  if (visual.kind === "compareBars") {
    const max = Math.max(visual.leftValue, visual.rightValue);
    return <div className="visualBox grid gap-4 md:grid-cols-2">{[{ label: visual.leftLabel, value: visual.leftValue, tone: "bg-sky-400" }, { label: visual.rightLabel, value: visual.rightValue, tone: "bg-violet-400" }].map((item) => <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="mb-2 text-sm font-semibold text-slate-700">{item.label}</div><div className="flex items-end gap-3"><div className="flex h-24 w-10 items-end rounded-t-xl bg-slate-100"><div className={`${item.tone} w-full rounded-t-xl`} style={{ height: `${(item.value / max) * 100}%` }} /></div><div className="text-lg font-bold text-slate-900">{item.value}</div></div></div>)}</div>;
  }
  if (visual.kind === "blockOptions") {
    return <div className="visualBox grid gap-3 md:grid-cols-2">{visual.options.map((rows, index) => <div key={index} className="space-y-2"><div className="text-sm font-semibold text-slate-700">{index + 1}번 모양</div><BlockShape rows={rows} /></div>)}</div>;
  }
  if (visual.kind === "speechBubbles") {
    return <div className="visualBox grid gap-3 md:grid-cols-3">{visual.speakers.map((speaker) => <div key={speaker.name} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-sm font-bold text-slate-900">{speaker.name}</div><div className="mt-3 rounded-2xl bg-sky-50 p-3 text-sm leading-6 text-slate-700">{speaker.text}</div></div>)}</div>;
  }
  if (visual.kind === "surveyGraph") {
    const max = Math.max(...visual.values);
    return <div className="visualBox rounded-2xl border border-slate-200 bg-white p-5 md:p-6"><div className="mb-4 text-base font-bold text-slate-700">좋아하는 과일 조사 그래프</div><div className="relative flex min-h-[320px] items-end justify-around gap-4 overflow-visible rounded-2xl border border-slate-100 bg-slate-50 px-4 pb-5 pt-8 md:min-h-[360px]"><div className="pointer-events-none absolute inset-x-0 top-8 bottom-14 bg-[linear-gradient(to_top,rgba(148,163,184,0.12)_1px,transparent_1px)] bg-[length:100%_32px]" />{visual.labels.map((label, index) => <div key={label} className="relative z-10 flex flex-1 flex-col items-center justify-end gap-3"><div className="text-base font-bold text-slate-700">{visual.values[index]}</div><div className="flex w-full max-w-20 items-end rounded-t-2xl bg-slate-200/60 shadow-inner md:max-w-24" style={{ height: `${(visual.values[index] / max) * 190 + 24}px` }}><div className="graphBar w-full rounded-t-2xl bg-emerald-400" style={{ height: "100%" }} /></div><div className="text-sm font-semibold text-slate-700 md:text-base">{label}</div></div>)}</div></div>;
  }
  if (visual.kind === "shape") {
    return <div className="visualBox rounded-2xl border border-slate-200 bg-white p-6"><ShapeVisual shape={visual} /></div>;
  }
  if (visual.kind === "numberLine") {
    return <NumberLineVisual line={visual} />;
  }
  return null;
}

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [count, setCount] = useState(10);
  const [selectedTypes, setSelectedTypes] = useState<QuestionSubtype[]>(DEFAULT_TYPES);
  const [questions, setQuestions] = useState<Question[]>(() => normalizeQuestions(generateQuestionSet({ count: 10, subtypes: DEFAULT_TYPES })));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [printMode, setPrintMode] = useState(false);
  const [printSheetMode, setPrintSheetMode] = useState<"exam" | "answers" | "solutions">("exam");
  const [savedExams, setSavedExams] = useState<SavedExam[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as SavedExam[];
    } catch {
      return [];
    }
  });
  const [saveName, setSaveName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const persistSavedExams = (next: SavedExam[]) => {
    setSavedExams(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const totalPoints = useMemo(() => questions.reduce((acc, question) => acc + (question.points ?? 1), 0), [questions]);
  const score = useMemo(() => questions.reduce((acc, question) => acc + (answers[question.id] === question.answerIndex ? (question.points ?? 1) : 0), 0), [answers, questions]);

  const regenerate = () => {
    setQuestions(normalizeQuestions(generateQuestionSet({ count, subtypes: selectedTypes })));
    setAnswers({});
    setSubmitted(false);
    setEditingId(null);
  };

  const regenerateOne = (target: Question) => {
    const nextSet = questions.map((question) => question.id !== target.id ? question : normalizeQuestion(generateQuestionSet({ count: 1, subtypes: [target.subtype] })[0]));
    setQuestions(nextSet.map((question, index) => normalizeQuestion({ ...question, id: `q-${index + 1}` }, index)));
    setAnswers({});
    setSubmitted(false);
    setEditingId(null);
  };

  const toggleType = (value: QuestionSubtype) => setSelectedTypes((prev) => prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]);

  const handlePrint = (mode: "exam" | "answers" | "solutions" = "exam") => {
    setPrintSheetMode(mode);
    setPrintMode(true);
    setSubmitted(false);
    window.setTimeout(() => {
      window.print();
      setPrintMode(false);
      setPrintSheetMode("exam");
    }, 120);
  };

  const saveExam = () => {
    const name = saveName.trim() || `문제지 ${new Date().toLocaleString("ko-KR")}`;
    persistSavedExams([{ id: crypto.randomUUID(), name, createdAt: new Date().toISOString(), questions }, ...savedExams]);
    setSaveName("");
  };

  const loadExam = (exam: SavedExam) => { setQuestions(normalizeQuestions(exam.questions)); setAnswers({}); setSubmitted(false); setEditingId(null); };
  const deleteExam = (id: string) => persistSavedExams(savedExams.filter((exam) => exam.id !== id));

  const exportExam = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "grade3-math-exam.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importExam = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setQuestions(normalizeQuestions(JSON.parse(text) as Question[]));
    setAnswers({}); setSubmitted(false); setEditingId(null); event.target.value = "";
  };

  const updateQuestion = (questionId: string, updater: (question: Question) => Question) => setQuestions((prev) => prev.map((question) => question.id === questionId ? normalizeQuestion(updater(question)) : question));

  const moveQuestion = (questionId: string, direction: "up" | "down") => {
    setQuestions((prev) => {
      const index = prev.findIndex((question) => question.id === questionId);
      if (index === -1) return prev;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next.map((question, idx) => normalizeQuestion({ ...question, id: `q-${idx + 1}` }, idx));
    });
  };

  const deleteQuestion = (questionId: string) => {
    setQuestions((prev) => prev.filter((question) => question.id !== questionId).map((question, idx) => normalizeQuestion({ ...question, id: `q-${idx + 1}` }, idx)));
    setAnswers((prev) => { const next = { ...prev }; delete next[questionId]; return next; });
  };

  const addQuestion = () => {
    const subtype = selectedTypes[0] ?? "number_reading";
    const created = normalizeQuestion(generateQuestionSet({ count: 1, subtypes: [subtype] })[0], questions.length);
    setQuestions((prev) => [...prev, { ...created, id: `q-${prev.length + 1}` }]);
  };

  const duplicateQuestion = (questionId: string) => {
    setQuestions((prev) => {
      const index = prev.findIndex((question) => question.id === questionId);
      if (index === -1) return prev;
      const source = prev[index];
      const copy = normalizeQuestion({ ...source, id: `q-copy-${Date.now()}`, choices: [...source.choices], explanation: [...source.explanation] }, index + 1);
      const next = [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)];
      return next.map((question, idx) => normalizeQuestion({ ...question, id: `q-${idx + 1}` }, idx));
    });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 print:max-w-none print:px-0 print:py-0">
      <section className="card p-6 md:p-8 print:hidden">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="pill bg-indigo-100 text-indigo-700">초등 3학년 수학</span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">수학 진단형 문제 생성기</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 md:text-base">생성, 풀이, 채점, 출력, 저장, 편집까지 포함한 초3 문제지 제작기입니다.</p>
          </div>
          <div className="rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-lg"><div className="text-xs text-slate-300">현재 점수</div><div className="mt-1 text-3xl font-bold">{submitted ? `${score} / ${totalPoints}` : "-"}</div></div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] print:grid-cols-1">
        <aside className="card h-fit p-5 md:p-6 print:hidden">
          <h2 className="text-lg font-bold text-slate-900">문제 생성 설정</h2>
          <div className="mt-5 space-y-5">
            <label className="block"><div className="mb-2 text-sm font-semibold text-slate-700">문항 수</div><select className="field" value={count} onChange={(event) => setCount(Number(event.target.value))}>{[5, 10, 15, 20].map((value) => <option key={value} value={value}>{value}문항</option>)}</select></label>
            <div><div className="mb-2 text-sm font-semibold text-slate-700">문제 유형</div><div className="grid gap-2 max-h-72 overflow-auto pr-1">{subtypeOptions.map((option) => { const active = selectedTypes.includes(option.value); return <label key={option.value} className={`flex items-center gap-3 rounded-2xl border px-3 py-3 text-sm transition ${active ? "border-indigo-300 bg-indigo-50 text-indigo-900" : "border-slate-200 bg-white text-slate-700"}`}><input type="checkbox" checked={active} onChange={() => toggleType(option.value)} className="h-4 w-4" /><span>{option.label}</span></label>; })}</div></div>
            <div className="grid gap-3">
              <button type="button" onClick={regenerate} className="rounded-2xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-500">새 문제지 만들기</button>
              <button type="button" onClick={addQuestion} className="rounded-2xl bg-fuchsia-600 px-4 py-3 font-semibold text-white hover:bg-fuchsia-500">문항 추가하기</button>
              <button type="button" onClick={() => setSubmitted(true)} className="rounded-2xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800">제출하고 채점하기</button>
              <button type="button" onClick={() => handlePrint("exam")} className="rounded-2xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-500">시험지 출력하기</button>
              <button type="button" onClick={() => handlePrint("answers")} className="rounded-2xl bg-teal-600 px-4 py-3 font-semibold text-white hover:bg-teal-500">정답지 출력하기</button>
              <button type="button" onClick={() => handlePrint("solutions")} className="rounded-2xl bg-cyan-700 px-4 py-3 font-semibold text-white hover:bg-cyan-600">해설지 출력하기</button>
              <button type="button" onClick={exportExam} className="rounded-2xl bg-amber-500 px-4 py-3 font-semibold text-white hover:bg-amber-400">JSON 내보내기</button>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-2xl bg-sky-600 px-4 py-3 font-semibold text-white hover:bg-sky-500">JSON 가져오기</button>
              <input ref={fileInputRef} type="file" accept="application/json" onChange={importExam} className="hidden" />
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="mb-2 text-sm font-semibold text-slate-700">현재 문제지 저장</div><input className="field" value={saveName} onChange={(e) => setSaveName(e.target.value)} placeholder="예: 3월 1주차 진단평가" /><button type="button" onClick={saveExam} className="mt-3 w-full rounded-2xl bg-violet-600 px-4 py-3 font-semibold text-white hover:bg-violet-500">저장하기</button></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="mb-3 text-sm font-semibold text-slate-700">저장된 문제지</div><div className="space-y-3 max-h-64 overflow-auto">{savedExams.length === 0 ? <div className="text-sm text-slate-500">아직 저장된 문제지가 없습니다.</div> : null}{savedExams.map((exam) => <div key={exam.id} className="rounded-2xl border border-slate-200 p-3"><div className="text-sm font-bold text-slate-900">{exam.name}</div><div className="mt-1 text-xs text-slate-500">{new Date(exam.createdAt).toLocaleString("ko-KR")}</div><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => loadExam(exam)} className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">불러오기</button><button type="button" onClick={() => deleteExam(exam.id)} className="rounded-xl border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-600">삭제</button></div></div>)}</div></div>
          </div>
        </aside>

        <section className="space-y-5 print:space-y-4">
          <div className="hidden print:block"><div className="mb-6 border-b-2 border-slate-800 pb-4"><h1 className="text-2xl font-bold">{printSheetMode === "exam" ? "초등학교 3학년 수학 진단 문제지" : printSheetMode === "answers" ? "초등학교 3학년 수학 정답지" : "초등학교 3학년 수학 해설지"}</h1><div className="mt-2 flex justify-between text-sm text-slate-600"><span>{printSheetMode === "exam" ? "이름: __________________" : "교사용 출력물"}</span><span>총 {questions.length}문항 / {totalPoints}점</span></div></div></div>

          {questions.map((question, index) => {
            const selected = answers[question.id];
            const isCorrect = selected === question.answerIndex;
            const isWrong = submitted && selected !== undefined && !isCorrect;
            const missed = submitted && selected === undefined;
            const editing = editingId === question.id;
            return (
              <article key={question.id} className="card p-5 md:p-6 print:break-inside-avoid print:rounded-none print:border print:border-slate-300 print:bg-white print:shadow-none print:p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between print:block">
                  <div className="w-full"><div className="flex flex-wrap items-center gap-2 text-xs font-semibold print:mb-2"><span className="pill bg-sky-100 text-sky-700 print:border print:border-slate-300 print:bg-white print:text-slate-900">{index + 1}번</span><span className="pill bg-amber-100 text-amber-700 print:border print:border-slate-300 print:bg-white print:text-slate-900">{question.unit}</span></div>{editing ? <textarea className="editField mt-3" value={question.prompt} onChange={(e) => updateQuestion(question.id, (q) => ({ ...q, prompt: e.target.value }))} rows={3} /> : <h3 className="mt-3 text-lg font-bold leading-7 text-slate-900 print:mt-0 print:text-base">{question.prompt}</h3>}</div>
                  <div className="flex flex-wrap gap-2 print:hidden"><button type="button" onClick={() => setEditingId(editing ? null : question.id)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">{editing ? "편집 완료" : "문제 편집"}</button><button type="button" onClick={() => moveQuestion(question.id, "up")} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">위로</button><button type="button" onClick={() => moveQuestion(question.id, "down")} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">아래로</button><button type="button" onClick={() => duplicateQuestion(question.id)} className="rounded-xl border border-violet-300 px-3 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50">복제</button><button type="button" onClick={() => regenerateOne(question)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">비슷한 문제</button><button type="button" onClick={() => deleteQuestion(question.id)} className="rounded-xl border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50">삭제</button></div>
                </div>
                <div className="mt-4"><VisualRenderer visual={question.visual} /></div>
                <div className="mt-5 grid gap-3">{question.choices.map((choice, choiceIndex) => { const chosen = selected === choiceIndex; const revealCorrect = submitted && question.answerIndex === choiceIndex; return <div key={`${question.id}-${choiceIndex}`} className={`rounded-2xl border px-4 py-3 text-left transition print:block print:rounded-none print:border-slate-300 print:bg-white print:text-slate-900 ${chosen ? "border-indigo-500 bg-indigo-50 text-indigo-900" : "border-slate-200 bg-white text-slate-700"} ${revealCorrect ? "ring-2 ring-emerald-400 print:ring-0" : ""}`}><div className="flex items-center gap-3"><button type="button" onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: choiceIndex }))} className="flex-1 text-left"><span className="font-semibold">{choiceIndex + 1}) </span>{editing ? null : choice}</button>{editing ? <input className="editChoiceField" value={choice} onChange={(e) => updateQuestion(question.id, (q) => ({ ...q, choices: q.choices.map((item, idx) => idx === choiceIndex ? e.target.value : item) }))} /> : null}{editing ? <label className="flex items-center gap-2 text-xs font-semibold text-slate-600"><input type="radio" checked={question.answerIndex === choiceIndex} onChange={() => updateQuestion(question.id, (q) => ({ ...q, answerIndex: choiceIndex }))} />정답</label> : null}</div></div>; })}</div>
                {editing ? <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 print:hidden"><div className="grid gap-4 md:grid-cols-[120px_minmax(0,1fr)]"><label className="text-sm font-semibold text-slate-700">배점<input type="number" min={1} className="editChoiceField mt-2" value={question.points ?? 1} onChange={(e) => updateQuestion(question.id, (q) => ({ ...q, points: Math.max(1, Number(e.target.value) || 1) }))} /></label><label className="text-sm font-semibold text-slate-700">해설<textarea className="editField mt-2" rows={4} value={question.explanation.join("\n")} onChange={(e) => updateQuestion(question.id, (q) => ({ ...q, explanation: e.target.value.split("\n").filter(Boolean) }))} /></label></div></div> : null}
                {submitted ? <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 print:hidden"><div className="flex flex-wrap items-center gap-2"><span className={`pill ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{isCorrect ? "정답" : missed ? "미응답" : "오답"}</span><span className="text-sm text-slate-600">정답: {question.answerIndex + 1}번</span><span className="text-sm text-slate-500">배점: {question.points ?? 1}점</span></div><ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-700">{question.explanation.map((line) => <li key={line}>{line}</li>)}</ol>{isWrong ? <p className="mt-2 text-sm font-semibold text-rose-600">선택한 답과 정답을 비교해 다시 풀어보세요.</p> : null}</div> : null}
                {printMode && printSheetMode === "exam" ? <div className="mt-4 hidden text-sm text-slate-500 print:block">정답: ( &nbsp;&nbsp;&nbsp; )</div> : null}
                {printMode && printSheetMode === "answers" ? <div className="mt-4 hidden text-sm font-semibold text-slate-700 print:block">정답: {question.answerIndex + 1}번 / 배점: {question.points ?? 1}점</div> : null}
                {printMode && printSheetMode === "solutions" ? <div className="mt-4 hidden rounded-none border border-slate-300 bg-slate-50 p-3 text-sm text-slate-700 print:block"><div className="font-semibold">정답: {question.answerIndex + 1}번 / 배점: {question.points ?? 1}점</div><ol className="mt-2 list-decimal space-y-1 pl-5">{question.explanation.map((line) => <li key={`print-${line}`}>{line}</li>)}</ol></div> : null}
              </article>
            );
          })}

          {printSheetMode !== "solutions" ? <div className="hidden print:block print:break-before-page"><h2 className="mb-4 text-xl font-bold">정답표</h2><div className="grid grid-cols-2 gap-3 text-sm">{questions.map((question, index) => <div key={`answer-${question.id}`} className="border border-slate-300 px-3 py-2">{index + 1}번 : {question.answerIndex + 1}번 ({question.points ?? 1}점)</div>)}</div></div> : null}
        </section>
      </section>
    </main>
  );
}
