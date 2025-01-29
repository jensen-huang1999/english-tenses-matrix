import * as yup from 'yup';

export const FieldsSchema = yup.object({
  translate: yup.string()
    .required('Обязательное поле'),
  simplePast: yup.string()
    .required('Обязательное поле'),
  inSentence: yup.string()
    .required('Обязательное поле'),
});


export type Fields = yup.InferType<typeof FieldsSchema>;
