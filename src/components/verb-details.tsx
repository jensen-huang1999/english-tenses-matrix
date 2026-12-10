import React from 'react';
import styled from 'styled-components';
import type { Verb } from '../domain';

const Details = styled.div`
  line-height: 1.55;
  overflow-wrap: anywhere;

  p {
    margin: 0 0 0.75em;
  }

  table {
    width: 100%;
    margin-bottom: 1em;
    border-collapse: collapse;
  }

  caption, th, td {
    text-align: left;
  }

  caption {
    caption-side: top;
    padding-bottom: 0.35em;
    font-weight: 600;
  }

  th, td {
    border-bottom: 1px solid #d9d9d9;
    padding: 0.35em 0.5em;
  }

  th {
    width: 50%;
    font-weight: normal;
  }

  blockquote {
    margin: 0;
    padding-left: 0.75em;
    border-left: 3px solid #91caff;
  }
`;

export function VerbDetails({ verb }: { verb: Verb }) {
  return (
    <Details
      lang="ru"
    >
      <p>{[verb.ru, ...(verb.otherTranslations ?? [])].join(', ')}</p>
      <p>
        <strong>{verb.bncVerbRank}-е место</strong> по частоте употребления среди глаголов в Британском национальном корпусе (BNC).
        <br />
        <small>
          <a
            href="https://ucrel.lancs.ac.uk/bncfreq/lists/5_2_all_rank_verb.txt"
            target="_blank"
            rel="noreferrer"
          >Leech, Rayson &amp; Wilson (2001), список 5.2</a>
          {' · '}
          <a
            href="https://creativecommons.org/licenses/by-sa/2.0/uk/"
            target="_blank"
            rel="noreferrer"
          >CC BY-SA 2.0 UK</a>
        </small>
      </p>
      <div
        dangerouslySetInnerHTML={{ __html: verb.addInfo }}
      />
    </Details>
  );
}
