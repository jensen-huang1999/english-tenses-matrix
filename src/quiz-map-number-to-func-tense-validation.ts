import type { Verb } from './domain';

type SentenceTemplate = (verb: Verb, pronoun: string) => string[];

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function isThirdPersonSingular(pronoun: string): boolean {
  return pronoun === 'he' || pronoun === 'she' || pronoun === 'it';
}

function thirdPersonForm(verb: string): string {
  if (verb === 'have') return 'has';
  if (/[^aeiou]y$/.test(verb)) return verb.slice(0, -1) + 'ies';
  if (/(?:s|sh|ch|x|z)$/.test(verb) || verb === 'do' || verb === 'go') return verb + 'es';
  return verb + 's';
}

function presentBe(pronoun: string): string {
  if (pronoun.toLowerCase() === 'i') return 'am';
  return isThirdPersonSingular(pronoun) ? 'is' : 'are';
}

function pastBe(pronoun: string): string {
  return pronoun.toLowerCase() === 'i' || isThirdPersonSingular(pronoun) ? 'was' : 'were';
}

function negativeForms(pronoun: string, auxiliary: string, verb?: string): string[] {
  const subject = capitalize(pronoun);
  const ending = verb ? ' ' + verb : '';
  const full = `${subject} ${auxiliary} not${ending}`;
  if (auxiliary === 'am') return [full, "I'm not"];
  const contracted = auxiliary === 'will' ? "won't" : `${auxiliary}n't`;
  return [full, `${subject} ${contracted}${ending}`];
}

const futureQuestion: SentenceTemplate = (verb, pronoun) => [`Will ${pronoun} ${verb.en}?`];
const futureAffirmative: SentenceTemplate = (verb, pronoun) => [`${capitalize(pronoun)} will ${verb.en}`];
const futureNegative: SentenceTemplate = (verb, pronoun) => negativeForms(pronoun, 'will', verb.en);

const presentQuestion: SentenceTemplate = (verb, pronoun) => {
  if (verb.en === 'be') return [`${capitalize(presentBe(pronoun))} ${pronoun}?`];
  const auxiliary = isThirdPersonSingular(pronoun) ? 'Does' : 'Do';
  return [`${auxiliary} ${pronoun} ${verb.en}?`];
};

const presentAffirmative: SentenceTemplate = (verb, pronoun) => {
  if (verb.en === 'be') return [`${capitalize(pronoun)} ${presentBe(pronoun)}`];
  const form = isThirdPersonSingular(pronoun) ? thirdPersonForm(verb.en) : verb.en;
  return [`${capitalize(pronoun)} ${form}`];
};

const presentNegative: SentenceTemplate = (verb, pronoun) => {
  if (verb.en === 'be') return negativeForms(pronoun, presentBe(pronoun));
  return negativeForms(pronoun, isThirdPersonSingular(pronoun) ? 'does' : 'do', verb.en);
};

const pastQuestion: SentenceTemplate = (verb, pronoun) => {
  if (verb.en === 'be') return [`${capitalize(pastBe(pronoun))} ${pronoun}?`];
  return [`Did ${pronoun} ${verb.en}?`];
};

const pastAffirmative: SentenceTemplate = (verb, pronoun) => {
  const forms = verb.en === 'be' ? [pastBe(pronoun)] : [verb.simplePast, ...(verb.otherPastForms ?? [])];
  return forms.map(form => `${capitalize(pronoun)} ${form}`);
};

const pastNegative: SentenceTemplate = (verb, pronoun) => {
  if (verb.en === 'be') return negativeForms(pronoun, pastBe(pronoun));
  return negativeForms(pronoun, 'did', verb.en);
};

export const quizMapNumberToFuncTenseValidation = [
  futureQuestion, futureAffirmative, futureNegative,
  presentQuestion, presentAffirmative, presentNegative,
  pastQuestion, pastAffirmative, pastNegative,
];
