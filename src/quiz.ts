import { createEffect, createEvent, createStore, merge, sample } from 'effector';
import type { Verb } from './domain';
import type { Fields, WordField } from './form-model';
import { quizMapNumberToPronoun } from './quiz-map-number-to-pronoun';
import { quizMapNumberToFuncTenseValidation } from './quiz-map-number-to-func-tense-validation';
import { playQuizSound, type QuizSound } from './quiz-sounds';
import { utilsShuffle } from './utils-shuffle';
import { $verbHistory, verbCompleted, verbMistakesRecorded } from './verb-history';
import { verbsByType, type VerbFilter } from './verbs_shuffled';

export type QuizSettings = {
  verbType: VerbFilter;
  verbCount: number;
  sentencesPerVerb: number;
  selection: 'popular' | 'leastPracticed';
};

type Cell = { tenseIndex: number; pronoun: string };
type QuizVerb = { verb: Verb; fields: WordField[]; cells: Cell[] };
type Field = keyof Fields;

export type QuizMistake = {
  verb: string;
  field: Field;
  tenseIndex?: number;
  pronoun?: string;
  answer: string;
  expected: string[];
  count: number;
};

export type QuizStats = {
  completedVerbs: number;
  completedSentences: number;
  firstTrySentences: number;
  errors: Record<Field, number>;
};

type Form = {
  translate: string;
  simplePast: string;
  sentences: string[];
  solvedCount: number;
  checked: Record<Field, boolean | null>;
};

type Quiz = {
  phase: 'setup' | 'active' | 'results';
  mode: 'practice' | 'retry';
  plan: QuizVerb[];
  verbIndex: number;
  tensesIndex: number;
  form: Form;
  stats: QuizStats;
  mistakes: Map<string, QuizMistake>;
};

const wordFields: WordField[] = ['translate', 'simplePast'];
const matrixCells = quizMapNumberToFuncTenseValidation.flatMap((_, tenseIndex) =>
  quizMapNumberToPronoun.map(pronoun => ({ tenseIndex, pronoun })),
);
export const maxSentencesPerVerb = matrixCells.length;

function newForm(): Form {
  return {
    translate: '',
    simplePast: '',
    sentences: [],
    solvedCount: 0,
    checked: { translate: null, simplePast: null, usageInSentence: null },
  };
}

function newQuiz(plan: QuizVerb[], mode: Quiz['mode'] = 'practice'): Quiz {
  return {
    phase: plan.length ? 'active' : 'setup',
    mode,
    plan,
    verbIndex: 0,
    tensesIndex: 0,
    form: newForm(),
    mistakes: new Map<string, QuizMistake>(),
    stats: {
      completedVerbs: 0,
      completedSentences: 0,
      firstTrySentences: 0,
      errors: { translate: 0, simplePast: 0, usageInSentence: 0 },
    },
  };
}

function wordConfirmed(quiz: Quiz): boolean {
  return quiz.phase === 'active' &&
    quiz.plan[quiz.verbIndex].fields.every(field => quiz.form.checked[field] === true);
}

function taskKey(verb: string, field: Field, cell?: Cell): string {
  return cell ? [verb, field, cell.tenseIndex, cell.pronoun].join('/') : [verb, field].join('/');
}

export const quizStarted = createEvent<QuizSettings>();
export const openSetup = createEvent();
export const retryMistakes = createEvent();
export const previousSentence = createEvent();
export const fieldChanged = createEvent<{ key: Field; value: string }>();
export const eventSubmittedFirstStep = createEvent();
export const eventSubmittedSecondStep = createEvent();
export const $quiz = createStore<Quiz>(newQuiz([]));

sample({
  clock: quizStarted,
  source: { quiz: $quiz, history: $verbHistory },
  filter: ({ quiz }, { verbType, verbCount, sentencesPerVerb }) =>
    quiz.phase === 'setup' && Number.isInteger(verbCount) && verbCount >= 1 &&
    verbCount <= verbsByType[verbType].length && Number.isInteger(sentencesPerVerb) &&
    sentencesPerVerb >= 0 && sentencesPerVerb <= maxSentencesPerVerb,
  fn: ({ history }, settings) => {
    const verbs = utilsShuffle(verbsByType[settings.verbType]);
    if (settings.selection === 'leastPracticed') {
      verbs.sort((a, b) => history[a.en].completions - history[b.en].completions);
    } else {
      verbs.sort((a, b) => a.bncVerbRank - b.bncVerbRank);
    }
    const selected = utilsShuffle(verbs.slice(0, settings.verbCount));
    return newQuiz(selected.map(verb => ({
      verb, fields: wordFields, cells: utilsShuffle(matrixCells).slice(0, settings.sentencesPerVerb),
    })));
  },
  target: $quiz,
});

$quiz
  .on(openSetup, quiz => quiz.phase === 'results' ? newQuiz([]) : quiz)
  .on(retryMistakes, quiz => {
    if (quiz.phase !== 'results' || !quiz.mistakes.size) return quiz;
    const plan = quiz.plan.map(({ verb, fields, cells }) => ({
      verb,
      fields: fields.filter(field => quiz.mistakes.has(taskKey(verb.en, field))),
      cells: cells.filter(cell => quiz.mistakes.has(taskKey(verb.en, 'usageInSentence', cell))),
    })).filter(item => item.fields.length || item.cells.length);
    return newQuiz(plan, 'retry');
  })
  .on(fieldChanged, (quiz, { key, value }) => {
    if (quiz.phase !== 'active') return quiz;
    const { form, tensesIndex } = quiz;
    const item = quiz.plan[quiz.verbIndex];
    if (key === 'usageInSentence') {
      if (!wordConfirmed(quiz) || tensesIndex >= item.cells.length) return quiz;
      const sentences = form.sentences.slice();
      sentences[tensesIndex] = value;
      return { ...quiz, form: { ...form, sentences, checked: { ...form.checked, usageInSentence: null } } };
    }
    if (!item.fields.includes(key)) return quiz;
    return {
      ...quiz, form: { ...form, [key]: value, checked: { translate: null, simplePast: null, usageInSentence: null } },
    };
  })
  .on(previousSentence, quiz => {
    if (!wordConfirmed(quiz) || quiz.tensesIndex === 0) return quiz;
    return {
      ...quiz, tensesIndex: quiz.tensesIndex - 1,
      form: { ...quiz.form, checked: { ...quiz.form.checked, usageInSentence: null } },
    };
  });

type FieldAnswer = { field: Field; answer: string; expected: string[] };
type Check = { quiz: Quiz; verb: string; wrong: Field[]; creditCompletion: boolean };

function grade(quiz: Quiz, answers: FieldAnswer[], cell?: Cell): Check {
  const item = quiz.plan[quiz.verbIndex];
  const verb = item.verb.en;
  const checked = { ...quiz.form.checked };
  let mistakes = quiz.mistakes;
  const stats = { ...quiz.stats, errors: { ...quiz.stats.errors } };
  const wrong: Field[] = [];
  for (const { field, answer, expected } of answers) {
    const normalized = answer.trim().toLowerCase();
    checked[field] = expected.some(option => option.trim().toLowerCase() === normalized);
    if (!checked[field]) {
      if (mistakes === quiz.mistakes) mistakes = new Map(quiz.mistakes);
      const key = taskKey(verb, field, cell);
      const count = (mistakes.get(key)?.count ?? 0) + 1;
      mistakes.set(key, { verb, field, ...cell, answer, expected, count });
      stats.errors[field]++;
      wrong.push(field);
    }
  }

  const next = { ...quiz, stats, mistakes, form: { ...quiz.form, checked } };
  const result = { quiz: next, verb, wrong, creditCompletion: false };
  if (wrong.length) return result;

  if (cell) {
    if (quiz.tensesIndex === quiz.form.solvedCount) {
      next.form.solvedCount++;
      stats.completedSentences++;
      if (!mistakes.has(taskKey(verb, 'usageInSentence', cell))) stats.firstTrySentences++;
    }
    if (quiz.tensesIndex + 1 < item.cells.length) {
      next.tensesIndex++;
      next.form.checked.usageInSentence = null;
      return result;
    }
  } else if (item.cells.length) {
    return result;
  }

  stats.completedVerbs++;
  if (quiz.verbIndex + 1 === quiz.plan.length) {
    next.phase = 'results';
  } else {
    next.verbIndex++;
    next.tensesIndex = 0;
    next.form = newForm();
  }
  result.creditCompletion = quiz.mode === 'practice';
  return result;
}

const wordChecked = sample({
  clock: eventSubmittedFirstStep,
  source: $quiz,
  filter: quiz => quiz.phase === 'active' && quiz.plan[quiz.verbIndex].fields.length > 0,
  fn: quiz => {
    const { verb, fields } = quiz.plan[quiz.verbIndex];
    const expected = {
      translate: [verb.ru, ...(verb.otherTranslations ?? [])],
      simplePast: [verb.simplePast, ...(verb.otherPastForms ?? [])],
    };
    return grade(quiz, fields.map(field => ({ field, answer: quiz.form[field], expected: expected[field] })));
  },
});

const sentenceChecked = sample({
  clock: eventSubmittedSecondStep,
  source: $quiz,
  filter: quiz => wordConfirmed(quiz) && quiz.plan[quiz.verbIndex].cells.length > 0,
  fn: quiz => {
    const { verb, cells } = quiz.plan[quiz.verbIndex];
    const cell = cells[quiz.tensesIndex];
    const expected = quizMapNumberToFuncTenseValidation[cell.tenseIndex](verb, cell.pronoun);
    return grade(quiz, [{
      field: 'usageInSentence', answer: quiz.form.sentences[quiz.tensesIndex] ?? '', expected,
    }], cell);
  },
});

const answerChecked = merge([wordChecked, sentenceChecked]);
$quiz.on(answerChecked, (_, result) => result.quiz);
const playQuizSoundFx = createEffect(playQuizSound);
sample({
  clock: answerChecked,
  fn: ({ wrong }): QuizSound => wrong.length ? 'error' : 'celebration',
  target: playQuizSoundFx,
});
sample({ clock: answerChecked, filter: result => result.creditCompletion, fn: result => result.verb, target: verbCompleted });
sample({
  clock: answerChecked, filter: result => result.wrong.length > 0,
  fn: result => ({ verb: result.verb, fields: result.wrong }), target: verbMistakesRecorded,
});

export const $values = $quiz.map(({ form, tensesIndex }): Fields => ({
  translate: form.translate, simplePast: form.simplePast, usageInSentence: form.sentences[tensesIndex] ?? '',
}));
export const $isFirstStepDone = $quiz.map(wordConfirmed);
export const $isSubmittedFirstStep = $quiz.map(({ form }) => form.checked.translate !== null || form.checked.simplePast !== null);
export const $isSubmittedSecondStep = $quiz.map(({ form }) => form.checked.usageInSentence !== null);
export const $currentWordCorrectness = $quiz.map(({ form }) => ({
  translate: form.checked.translate === true,
  simplePast: form.checked.simplePast === true,
  usageInSentence: form.checked.usageInSentence === true,
}));
export const $stats = $quiz.map(quiz => quiz.stats);
export const $mistakes = $quiz.map(quiz => quiz.mistakes).map(mistakes => Array.from(mistakes.values()));
