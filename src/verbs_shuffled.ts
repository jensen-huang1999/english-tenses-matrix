import { Verb } from './domain';
import { utilsShuffle } from './utils-shuffle';
import VERBS from './quiz-verbs.json';

export const VERBS_SHUFFLED:Array<Verb> = utilsShuffle<Verb>(VERBS);

export const verbsByType = {
  all: VERBS_SHUFFLED,
  irregular: VERBS_SHUFFLED.filter(verb => verb.isIrregular),
  regular: VERBS_SHUFFLED.filter(verb => !verb.isIrregular),
};

export type VerbFilter = keyof typeof verbsByType;
