import { Verb } from './domain';
import { utilsShuffle } from './utils-shuffle';
import VERBS from './quiz-verbs.json';

export const VERBS_SHUFFLED:Array<Verb> = utilsShuffle<Verb>(VERBS);
