import * as effector from 'effector';
import React from 'react';
import { ValidationError } from 'yup';
import { Fields, FieldsSchema } from './domain';

export type Form<M> = {
  touched: { [key in keyof M]: boolean; };
  errors: { [key in keyof M]: boolean; };
  values: M;
  isSubmitting: boolean;
}

export const submittedFirstStep = effector.createEvent<Form<Fields>>();
export const submittedSecondStep = effector.createEvent<void>();
export const fieldChanged = effector.createEvent<{ key: string; value: string; }>();
export const fieldBlurred = effector.createEvent<string>();
export const fieldFocused = effector.createEvent<{ key: string; value: string; }>();
export const fieldValidated = effector.createEvent<string>();
export const fieldsAllValidated = effector.createEvent<Form<Fields>>();

export const handleChange = fieldChanged.prepend<React.ChangeEvent<HTMLInputElement>>((event) => ({
  key: event.target.name,
  value: event.target.value,
}));
export const handleFocus = fieldFocused.prepend<React.FocusEvent<HTMLInputElement>>((event) => ({
  key: event.target.name,
  value: event.target.value,
}));
export const handleBlur = fieldBlurred.prepend<React.FocusEvent<HTMLInputElement>>((event) => (
  event.target.name
));

export const $form = effector.createStore<Form<{ [keys in keyof Fields]: string }>>({
  errors: {
    simplePast: false,
    translate: false,
    inSentence: false,
  },
  touched: {
    simplePast: false,
    translate: false,
    inSentence: false,
  },
  values: {
    simplePast: '',
    translate: '',
    inSentence: '',
  },
  isSubmitting: false,
}, { name: 'form' });
$form.on(fieldChanged, (state, payload) => {
  return ({
    ...state,
    values: {
      ...state.values,
      [payload.key]: payload.value,
    },
    touched: {
      ...state.touched,
      [payload.key]: true,
    },
  });
});
$form.on(fieldsAllValidated, (state) => {
  const errors: { [key in keyof Fields]: boolean } = { ...state.errors };
  try {
    FieldsSchema.validateSync(state.values, { abortEarly: false });
  } catch (error) {
    if (!ValidationError.isError(error)) {
      throw new Error('Пришла неизвестная ошибка');
    }
    error?.inner?.forEach((el) => {
      if (el.path && el.path in errors) {
        (errors as { [key: string]: boolean })[el.path] = true;
      }
    });
  }

  return {
    ...state,
    touched: {
      ...Object
        .keys(state.touched)
        .reduce<{ [key in keyof Fields]: boolean }>((acc, cur) => {
          (acc as { [key: string]: boolean })[cur] = true;
          return acc;
        }, { ...state.touched }),
    },
    errors,
  };
});
$form.on(fieldValidated, (state, payload) => {
  const result = {
    ...state,
    errors: {
      ...state.errors,
      [payload]: false,
    },
  };

  try {
    FieldsSchema.validateSyncAt(payload, state.values);
  } catch (error) {
    if (!ValidationError.isError(error)) {
      throw new Error('Пришла неизвестная ошибка');
    }
    if (
      !error.path
      || !(error.path in state.touched)
    ) {
      return;
    }

    console.dir(error );
    (result.errors as { [key: string]: boolean })[error.path] = error.path === payload;

  }
  return result;
});

$form.on(fieldFocused, (state, payload) => ({
  ...state,
  touched: {
    ...state.touched,
    [payload.key]: true,
  },
}));
//
// const submitFormFx = effector.createEffect((params: Form<Fields>) => {
//   console.log('>>> SubmitFormFx', params);
// });

effector.sample({
  clock: fieldBlurred,
  source: fieldBlurred,
  target: fieldValidated,
});
effector.sample({
  clock: fieldChanged,
  source: fieldChanged,
  fn: (payload) => payload.key,
  target: fieldValidated,
});

effector.sample({
  clock: submittedFirstStep,
  source: $form,
  target: [fieldsAllValidated],
});
