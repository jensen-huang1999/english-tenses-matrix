import React from 'react';
import styled from 'styled-components';

type Label = { ru: string; en: string };

type Pattern = {
  subjects: string[];
  auxiliary: string;
  affirmative: string;
  negative: string;
  ending?: 's' | 'ed';
};

const doSubjects = ['I', 'You', 'We', 'They'];
const doesSubjects = ['He', 'She'];
const allSubjects = [...doSubjects, ...doesSubjects];

const columns = [
  { ru: 'Вопрос', en: 'Question' },
  { ru: 'Утверждение', en: 'Affirmative' },
  { ru: 'Отрицание', en: 'Negative' },
];

const tenses: (Label & { rows: Pattern[] })[] = [
  {
    ru: 'Будущее', en: 'Future Simple',
    rows: [
      { subjects: allSubjects, auxiliary: 'Will', affirmative: 'Will work', negative: 'Will not work' },
    ],
  },
  {
    ru: 'Настоящее', en: 'Present Simple',
    rows: [
      { subjects: doSubjects, auxiliary: 'Do', affirmative: 'Work', negative: 'don’t work' },
      { subjects: doesSubjects, auxiliary: 'Does', affirmative: 'Works', negative: 'doesn’t work', ending: 's' },
    ],
  },
  {
    ru: 'Прошедшее', en: 'Past Simple',
    rows: [
      { subjects: allSubjects, auxiliary: 'Did', affirmative: 'Worked', negative: "Didn't work", ending: 'ed' },
    ],
  },
];

const Viewport = styled.div`
  container-type: inline-size;
  width: clamp(33.33rem, calc(82vh - 8px), 1434px);
  width: clamp(33.33rem, calc(82dvh - 8px), 1434px);
  max-width: 100%;
  max-height: 70vh;
  max-height: 70dvh;
  overflow: auto;
  overscroll-behavior: contain;
`;

const Matrix = styled.table`
  width: 100%;
  min-width: 44.4em;
  table-layout: fixed;
  border-collapse: collapse;
  text-align: center;
  color: #212529;
  font: 600 max(0.75rem, 2.25cqi) / 1.5 'Open Sans', system-ui, sans-serif;
  white-space: nowrap;

  th, td {
    padding: 0;
    border: 1px solid #dee2e6;
    vertical-align: middle;
  }

  thead, tbody:nth-of-type(2) tr:first-child > *, tbody:last-child {
    background: #f2f2f2;
  }

  thead th {
    height: 2.9em;
  }

  thead th:nth-child(1) { width: 27.8%; }
  thead th:nth-child(2) { width: 25.2%; }
  thead th:nth-child(3) { width: 29.4%; }

  th {
    font-weight: 800;
    line-height: 1.3;
  }

  th small {
    display: block;
    color: #3b4650;
    font-size: 0.77em;
    font-weight: 600;
    line-height: 1.45;
  }

  tbody th > div {
    display: inline-block;
    vertical-align: middle;
    writing-mode: vertical-rl;
    text-orientation: sideways;
  }

  td > div {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.7em 0 0.7em 0.7em;
  }

  td:first-child > div {
    padding-left: 0;
  }

  .subjects {
    position: relative;
    white-space: pre;
    margin-right: 1.95em;
    padding-block: 0.3em;
  }

  .subjects::before, .subjects::after {
    content: '';
    position: absolute;
    left: calc(100% + 0.35em);
    width: 0.65em;
    height: 50%;
    border-right: 0.09em solid;
    border-radius: 0 0.65em 0.65em 0;
  }

  .subjects::before { top: 0; }
  .subjects::after { bottom: 0; }

  td:first-child .subjects {
    margin: 0 0.95em 0 1.93em;
    padding-right: 1em;
    border-right: 1px solid #dee2e6;
  }

  td:first-child .subjects::before, td:first-child .subjects::after {
    left: auto;
    right: calc(100% + 0.25em);
    transform: scaleX(-1);
  }

  [data-ending] {
    position: relative;
  }

  [data-ending]::after {
    content: '';
    position: absolute;
    bottom: -0.05em;
    right: -0.57em;
    width: 1.25em;
    border-bottom: 0.16em solid #fa5027;
    transform: rotate(-28deg);
  }

  [data-ending='s']::after {
    height: 0.8em;
    width: 1.1em;
    border-radius: 50%;
  }
`;

function Heading({ ru, en }: Label) {
  return (
    <div>
      <span
        lang="ru"
      >{ru}</span>
      <small>{en}</small>
    </div>
  );
}

function Examples({ subjects, auxiliary, affirmative, negative, ending }: Pattern) {
  const pronouns = (
    <span
      className="subjects"
    >{subjects.join('\n')}</span>
  );

  return (
    <>
      <td><div>{auxiliary} {pronouns} Work</div></td>
      <td>
        <div>
          {pronouns}{' '}
          <span
            data-ending={ending}
          >{affirmative}</span>
        </div>
      </td>
      <td><div>{pronouns} {negative}</div></td>
    </>
  );
}

export function TensesMatrix() {
  return (
    <Viewport
      tabIndex={0}
      role="region"
      lang="ru"
      aria-label="Образование вопросов, утверждений и отрицаний в Future Simple, Present Simple и Past Simple"
    >
      <Matrix
        lang="en"
        aria-label="Tenses Matrix"
      >
        <thead>
          <tr>
            {columns.map(column => (
              <th
                key={column.en}
                scope="col"
              >
                <Heading
                  {...column}
                />
              </th>
            ))}
            <td />
          </tr>
        </thead>
        {tenses.map(({ ru, en, rows }) => (
          <tbody
            key={en}
          >
            {rows.map((row, index) => (
              <tr
                key={row.auxiliary}
              >
                <Examples
                  {...row}
                />
                {index === 0 && (
                  <th
                    scope="rowgroup"
                    rowSpan={rows.length}
                  >
                    <Heading
                      ru={ru}
                      en={en}
                    />
                  </th>
                )}
              </tr>
            ))}
          </tbody>
        ))}
      </Matrix>
    </Viewport>
  );
}
