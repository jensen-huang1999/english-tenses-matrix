import { StringSchema } from 'yup';

declare module 'yup' {
  interface StringSchema {
    append(appendStr: string): this;
  }
}
