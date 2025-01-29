import { Verb } from './domain';
import { utilsShuffle } from './utils-shuffle';
import VERBS from './verbs.json';

const DICT_COOKED_VERBS = utilsShuffle<Verb>(VERBS);

export { DICT_COOKED_VERBS };
