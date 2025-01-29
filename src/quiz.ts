import { createEvent, createStore } from 'effector';
import { Fields } from './domain';
import { submittedFirstStep } from './form';
import { utilsShuffle } from './utils-shuffle';
import VERBS from './verbs.json';

export type Quiz = {
  currentWord: {
    [key in keyof Fields]: boolean;
  };
  index: number;
  shuffledQuestionSequence: Array<number>;
  errorsCount: number;
}

function createQuestionsOrder(): Array<number> {
  return utilsShuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
}

const QuizNextQuestion = createEvent<void>();
const QuizSubmitted = createEvent<void>();
const QuizValidateMeaning = createEvent<void>();

export const $quiz = createStore<Quiz>({
  currentWord: {
    simplePast: false,
    translate: false,
    inSentence: false,
  },
  shuffledQuestionSequence: createQuestionsOrder(),
  errorsCount: 0,
  index: 0,
}, { name: 'quiz' });
$quiz.on(QuizNextQuestion, (quiz) => {
  if (quiz.index + 1 > VERBS.length - 1) return quiz;
  return {
    ...quiz,
    currentWord: {
      ...quiz.currentWord,
      index: quiz.index + 1,
    },
    shuffledQuestionSequence: quiz.shuffledQuestionSequence,
  };
});
$quiz.on(submittedFirstStep, (quiz, payload) => {
  console.log('>>> QuizValidateMeaning', payload);

  const _quiz = JSON.parse(JSON.stringify(quiz));
  if (payload.values.translate.trim() === VERBS[quiz.shuffledQuestionSequence[quiz.index]].ru) {
    _quiz.value.translate = true;
  }
  if (payload.values.translate.trim() === VERBS[quiz.shuffledQuestionSequence[quiz.index]].ru) {
    _quiz.value.translate = true;
  }
  return quiz;
});

// $form.on(formSubmitted, (quiz) => quiz);
// sample({
//   clock: submitMeaning,
//   source: submitMeaning,
//   target: QuizValidateMeaning,
// });
