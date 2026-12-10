import { createEvent, createStore, sample } from 'effector';
import type { Fields } from './form-model';
import { VERBS_SHUFFLED } from './verbs_shuffled';

type ErrorField = keyof Fields;
type VerbRecord = { completions: number; errors: Record<ErrorField, number> };
export type VerbHistory = Record<string, VerbRecord>;

type HistoryChange =
  | { type: 'complete'; verb: string }
  | { type: 'errors'; verb: string; fields: ErrorField[] }
  | { type: 'replace'; history: VerbHistory };

const storageKey = 'tenses-quiz.verb-history.v1';
const knownVerbs = new Set(VERBS_SHUFFLED.map(verb => verb.en));
const versionOneVerbs = `
  be have do say go get make know think take see come want look use find give tell work call
  try ask need feel become leave put mean keep let begin seem help talk turn start show hear play run
  move like live believe hold bring happen write provide sit stand lose pay meet include continue set learn change lead
  understand watch follow stop create speak read allow add spend grow open walk win offer remember love consider appear buy
  wait serve die send expect build stay fall cut reach kill remain suggest raise pass sell require report decide pull
`.trim().split(/\s+/);
const errorFields: ErrorField[] = ['translate', 'simplePast', 'usageInSentence'];
const emptyHistory: VerbHistory = Object.fromEntries(
  VERBS_SHUFFLED.map(({ en }) => [en, { completions: 0, errors: { translate: 0, simplePast: 0, usageInSentence: 0 } }]),
);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCounter(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function parseHistory(text: string): VerbHistory {
  const file: unknown = JSON.parse(text);
  if (!isObject(file) || (file.version !== 1 && file.version !== 2) || !isObject(file.verbs)) {
    throw new Error('Нужен JSON-файл статистики тренажёра версии 1 или 2.');
  }
  const records = file.verbs;
  const expectedVerbs = file.version === 1 ? versionOneVerbs : [...knownVerbs];
  if (Object.keys(records).length !== expectedVerbs.length) {
    throw new Error('В файле должен быть полный набор глаголов для его версии.');
  }
  const history = { ...emptyHistory };
  for (const verb of expectedVerbs) {
    const record = records[verb];
    if (!isObject(record) || !isCounter(record.completions) || !isObject(record.errors)) {
      throw new Error(`Некорректная статистика для «${verb}».`);
    }
    const { translate, simplePast, usageInSentence } = record.errors;
    if (!isCounter(translate) || !isCounter(simplePast) || !isCounter(usageInSentence)) {
      throw new Error(`Некорректное число ошибок для «${verb}».`);
    }
    history[verb] = { completions: record.completions, errors: { translate, simplePast, usageInSentence } };
  }
  return history;
}

export function serializeVerbHistory(history: VerbHistory, pretty = false): string {
  return JSON.stringify({ version: 2, verbs: history }, null, pretty ? 2 : undefined);
}

function readStorage(): VerbHistory {
  const data = window.localStorage.getItem(storageKey);
  return data === null ? emptyHistory : parseHistory(data);
}

function applyChange(history: VerbHistory, change: HistoryChange): VerbHistory {
  if (change.type === 'replace') return change.history;
  const record = history[change.verb];
  if (change.type === 'complete') {
    return {
      ...history,
      [change.verb]: { ...record, completions: Math.min(Number.MAX_SAFE_INTEGER, record.completions + 1) },
    };
  }
  const errors = { ...record.errors };
  for (const field of new Set(change.fields)) {
    errors[field] = Math.min(Number.MAX_SAFE_INTEGER, errors[field] + 1);
  }
  return { ...history, [change.verb]: { ...record, errors } };
}

let initialHistory = emptyHistory;
let initialIssue = '';
if (typeof window !== 'undefined') {
  try {
    initialHistory = readStorage();
  } catch {
    initialIssue = 'Не удалось прочитать статистику из хранилища браузера.';
  }
}

const historyChanged = createEvent<HistoryChange>();
const historyLoaded = createEvent<VerbHistory>();
const storageIssueChanged = createEvent<string>();
export const verbCompleted = createEvent<string>();
export const verbMistakesRecorded = createEvent<{ verb: string; fields: ErrorField[] }>();
export const $verbHistory = createStore(initialHistory)
  .on(historyChanged, applyChange)
  .on(historyLoaded, (_, history) => history);
export const $historyStorageIssue = createStore(initialIssue)
  .on(storageIssueChanged, (_, issue) => issue);

sample({
  clock: verbCompleted,
  filter: verb => knownVerbs.has(verb),
  fn: (verb): HistoryChange => ({ type: 'complete', verb }),
  target: historyChanged,
});

sample({
  clock: verbMistakesRecorded,
  filter: ({ verb, fields }) => knownVerbs.has(verb) && fields.length > 0 && fields.every(field => errorFields.includes(field)),
  fn: ({ verb, fields }): HistoryChange => ({ type: 'errors', verb, fields }),
  target: historyChanged,
});

export function importVerbHistory(text: string) {
  const history = parseHistory(text);
  historyChanged({ type: 'replace', history });
}

if (typeof window !== 'undefined') {
  let pending: HistoryChange[] = [];
  let saving = false;

  const flush = () => {
    if (!pending.length) return;
    const latest = pending[0].type === 'replace' ? emptyHistory : readStorage();
    const history = pending.reduce(applyChange, latest);
    window.localStorage.setItem(storageKey, serializeVerbHistory(history));
    pending = [];
    historyLoaded(history);
    storageIssueChanged('');
  };

  const save = async () => {
    if (saving) return;
    saving = true;
    try {
      if ('locks' in window.navigator) {
        await window.navigator.locks.request(storageKey, flush);
      } else {
        flush();
      }
    } catch {
      storageIssueChanged('Статистика этой вкладки пока не сохранена в браузере. Её можно экспортировать в JSON.');
      return;
    } finally {
      saving = false;
    }
    if (pending.length) void save();
  };

  historyChanged.watch(change => {
    if (change.type === 'replace') pending = [];
    pending.push(change);
    void save();
  });

  window.addEventListener('pagehide', () => {
    try {
      flush();
    } catch {
      storageIssueChanged('Не удалось сохранить статистику перед закрытием вкладки.');
    }
  });

  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    try {
      historyLoaded(pending.reduce(applyChange, readStorage()));
      if (pending.length) void save();
      else storageIssueChanged('');
    } catch {
      storageIssueChanged('Не удалось прочитать статистику из другой вкладки.');
    }
  });
}
