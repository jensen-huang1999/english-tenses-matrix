import { createEvent, createStore, sample } from 'effector';
import React from 'react';
import * as yup from 'yup';

const FieldsSchema = yup.object({
  translate: yup.string()
    .required('Обязательное поле'),
  simplePast: yup.string()
    .required('Обязательное поле'),
  usageInSentence: yup.string()
    .required('Обязательное поле'),
});
type Fields = yup.InferType<typeof FieldsSchema>;

const eventSubmittedFirstStep = createEvent<void>();
const eventSubmittedSecondStep = createEvent<void>();

const eventClearedFields = createEvent<Array<keyof Fields>>();
//change
const eventFieldChanged = createEvent<{ key: string; value: string; }>();
const eventHandleFieldChanged = eventFieldChanged.prepend<React.ChangeEvent<HTMLInputElement>>((event) => ({
  key: event.target.name,
  value: event.target.value,
}));
//focus
const eventFieldFocused = createEvent<{ key: string; value: string; }>();
const eventHandleFieldFocused = eventFieldFocused.prepend<React.FocusEvent<HTMLInputElement>>((event) => ({
  key: event.target.name,
  value: event.target.value,
}));
//blur
const eventFieldBlurred = createEvent<string>();
const eventHandleFieldBlurred = eventFieldBlurred.prepend<React.FocusEvent<HTMLInputElement>>((event) => (
  event.target.name
));

const eventResetTenses = createEvent<void>();
const eventReset = createEvent<void>();

type TouchedFields = {
  [key in keyof Fields]: boolean;
} & {firstStepSubmitted: boolean;}
const $touched = createStore<TouchedFields>({
  simplePast: false,
  translate: false,
  usageInSentence: false,
  firstStepSubmitted: false,
})
  .on(eventFieldChanged, (state, payload) => ({
    ...state,
    [payload.key as keyof Fields]: true,
    firstStepSubmitted: false,
  }))
  .on(eventSubmittedFirstStep, (state) => ({
    ...state,
    firstStepSubmitted: true,
  }))
  .on(eventResetTenses, (state) => ({
    ...state,
    usageInSentence: false,
  }))
  .reset(eventReset);

const $values = createStore<Fields>({
  simplePast: '',
  translate: '',
  usageInSentence: '',
})
  .on(eventFieldChanged, (state, payload) => {
    return ({
      ...state,
      [payload.key as keyof Fields]: payload.value,
    });
  })
  .on(eventResetTenses, (state) => {
    return ({
      ...state,
      usageInSentence: '',
    });
  })
  .reset(eventReset);

const $isSubmittedFirstStep = createStore<boolean>(false)
  .on(eventSubmittedFirstStep, () => true)
  .on(eventFieldChanged, (state, payload) => payload.key === 'translate' ||  payload.key === 'simplePast' ? false : state)
  .reset(eventReset);

const $isSubmittedSecondStep = createStore<boolean>(false)
  .on(eventSubmittedSecondStep, () => true)
  .on(eventFieldChanged, (state, payload) => payload.key === 'usageInSentence' ? false : state)
  .reset(eventReset);


export {
  eventSubmittedFirstStep,
  eventSubmittedSecondStep,
  eventClearedFields,
  eventFieldChanged,
  eventHandleFieldChanged,
  eventFieldFocused,
  eventHandleFieldFocused,
  eventFieldBlurred,
  eventHandleFieldBlurred,
  eventResetTenses,
  eventReset,
  $touched,
  $values,
  $isSubmittedFirstStep,
  $isSubmittedSecondStep,
  Fields,
}

