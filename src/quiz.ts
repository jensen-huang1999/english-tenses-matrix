import * as eff from 'effector';
import {
  $values,
  eventResetTenses,
  eventSubmittedFirstStep,
  eventSubmittedSecondStep,
  Fields,
} from './form-model';
import { quizMapNumberToPronoun } from './quiz-map-number-to-pronoun';
import { quizMapNumberToFuncTenseValidation } from './quiz-map-number-to-func-tense-validation';
import { VERBS_SHUFFLED } from './verbs_shuffled';
import { utilsShuffle } from './utils-shuffle';

type Quiz = {
  verbIndex: number;
  tensesList: Array<string>;
  tensesIndex: number;
  errorsCount: number;
  isDoneFirstStep: boolean,
}

function createShuffleNumbersForMatrixTenses(): Array<string> {
  return utilsShuffle(
    new Array(2)
      .fill(0)
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      .map((_, i) => `${Math.floor(i / 6)}${i % 6}`),
  );
}
const QuizReset = eff.createEvent();


const $quiz = eff.createStore<Quiz>({
  verbIndex: 0,
  tensesList: createShuffleNumbersForMatrixTenses(),
  tensesIndex: 0,
  errorsCount: 0,
  isDoneFirstStep: false,
})
  .reset(QuizReset);

const $currentWordCorrectness = eff.createStore<{[key in keyof Fields]: boolean;}>({
  simplePast: false,
  translate: false,
  usageInSentence: false,
})
  .reset(QuizReset);

const $done = eff.createStore<boolean>(false);

eff.sample({
  clock: [eventSubmittedFirstStep, eventSubmittedSecondStep],
  source: [$values, $quiz] as const,
  fn: ([values, quiz]): {[key in keyof Fields]: boolean;} => {
    return {
      simplePast: values.simplePast.toLowerCase().trim() === VERBS_SHUFFLED[quiz.verbIndex]?.simplePast?.toLowerCase().trim(),
      translate: values.translate.toLowerCase().trim() === VERBS_SHUFFLED[quiz.verbIndex]?.ru.toLowerCase().trim(),
      usageInSentence:
        values.usageInSentence.toLowerCase().trim()
        ===
        quizMapNumberToFuncTenseValidation[Number(quiz.tensesList[quiz.tensesIndex].slice(0,1))](
          VERBS_SHUFFLED[quiz.verbIndex],
          quizMapNumberToPronoun[Number(quiz.tensesList[quiz.tensesIndex].slice(1,2))],
        ).toLowerCase().trim(),
    }
  },
  target: $currentWordCorrectness,
});

eff.sample({
  clock: $currentWordCorrectness,
  source: [$currentWordCorrectness, $quiz] as const,
  filter: ([currentWordCorrectness, quiz]) => {
    const correct = (
      currentWordCorrectness.simplePast
      && currentWordCorrectness.translate
      && currentWordCorrectness.usageInSentence
    );
    return correct && quiz.tensesIndex + 1 < quiz.tensesList.length
  },
  fn: ([currentWordCorrectness, quiz]): Quiz => ({
    ...quiz,
    tensesIndex: quiz.tensesIndex + 1,
  }),
  target: [$quiz, eventResetTenses],
});

eff.sample({
  clock: $currentWordCorrectness,
  source: [$currentWordCorrectness, $quiz] as const,
  filter: ([currentWordCorrectness, quiz]) => {
    const correct = (
      currentWordCorrectness.simplePast
      && currentWordCorrectness.translate
      && currentWordCorrectness.usageInSentence
    );
    return correct
      && quiz.tensesIndex + 1 == quiz.tensesList.length
      && quiz.verbIndex + 1 < VERBS_SHUFFLED.length
  },
  fn: ([currentWordCorrectness, quiz]): Quiz => ({
    ...quiz,
    verbIndex: quiz.verbIndex + 1,
  }),
  target: [$quiz, eventResetTenses],
});

eff.sample({
  clock: $currentWordCorrectness,
  source: [$currentWordCorrectness, $quiz] as const,
  filter: ([currentWordCorrectness, quiz]) => {
    const correct = (
      currentWordCorrectness.simplePast
      && currentWordCorrectness.translate
      && currentWordCorrectness.usageInSentence
    );
    console.log('>>>', quiz.tensesIndex, quiz.tensesList.length);
    return correct
      && quiz.verbIndex + 1 == VERBS_SHUFFLED.length
      && quiz.tensesIndex + 1 == quiz.tensesList.length
  },
  fn: () => true,
  target: $done,
});

export {
  $quiz,
  $currentWordCorrectness,
  $done,
}
export type {
  Quiz
}
