export type Fields = {
  translate: string;
  simplePast: string;
  usageInSentence: string;
};

export type WordField = Exclude<keyof Fields, 'usageInSentence'>;
