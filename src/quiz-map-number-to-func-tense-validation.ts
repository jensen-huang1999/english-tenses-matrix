import { Verb } from './domain';

const template1FutureInterrogative = (verb: Verb, pronoun: string) => `Will ${pronoun} ${verb.en}?`;
const template2FutureAffirmative = (verb: Verb, pronoun: string) => `${pronoun[0].toUpperCase() + pronoun.slice(1)} will ${verb.en}`;
const template3FutureNegative = (verb: Verb, pronoun: string) => `${pronoun[0].toUpperCase() + pronoun.slice(1)} will not ${verb.en}`;
// ===============
const template4PresentInterrogative = (verb: Verb, pronoun: string) => {
  const isHeShe = pronoun.toLowerCase() === 'he' || pronoun.toLowerCase() === 'she';
  return `Do${isHeShe ? 'es' : ''} ${pronoun} ${verb.en}?`;
};
const template5PresentAffirmative = (verb: Verb, pronoun: string) => {
  const isHeShe = pronoun.toLowerCase() === 'he' || pronoun.toLowerCase() === 'she';
  return `${pronoun[0].toUpperCase() + pronoun.slice(1)} ${verb.en}${isHeShe ? 's' : ''}`;
};
const template6PresentNegative = (verb: Verb, pronoun: string) => {
  const isHeShe = pronoun.toLowerCase() === 'he' || pronoun.toLowerCase() === 'she';
  return `${pronoun[0].toUpperCase() + pronoun.slice(1)} do${isHeShe ? 'esn\'t' : 'n\'t'} ${verb.en}`;
};
// ===============
const template7PastInterrogative = (verb: Verb, pronoun: string) => `Did ${pronoun} ${verb.en}?`;
const template8PastAffirmative = (verb: Verb, pronoun: string) => `${pronoun[0].toUpperCase() + pronoun.slice(1)} ${verb.simplePast ? verb.simplePast : verb.en + 'd'}`;
const template9PastNegative = (verb: Verb, pronoun: string) => `${pronoun[0].toUpperCase() + pronoun.slice(1)} didn't ${verb.en}`;

export const quizMapNumberToFuncTenseValidation = [
  template1FutureInterrogative,
  template2FutureAffirmative,
  template3FutureNegative,
  template4PresentInterrogative,
  template5PresentAffirmative,
  template6PresentNegative,
  template7PastInterrogative,
  template8PastAffirmative,
  template9PastNegative,
];
