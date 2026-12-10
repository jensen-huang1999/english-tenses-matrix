import * as Icons from '@ant-design/icons';
import { CheckCircleOutlined } from '@ant-design/icons';
import * as Antd from 'antd';
import { Input } from 'antd';
import { Content } from 'antd/es/layout/layout';
import { useUnit } from 'effector-react';
import React, { use, useEffect, useState } from 'react';
import styled, { css } from 'styled-components';
import {
  $isSubmittedFirstStep,
  $isSubmittedSecondStep,
  $touched,
  $values,
  eventHandleFieldBlurred,
  eventHandleFieldChanged,
  eventHandleFieldFocused,
  eventSubmittedFirstStep,
  eventSubmittedSecondStep,
} from '../form-model';
import '../quiz';
import imageTensesMatrix from '../images/tenses-matrix.png';
import { $currentWordCorrectness, $quiz, $done } from '../quiz';
import { quizMapNumberToPronoun } from '../quiz-map-number-to-pronoun';
import {
  QuizMapTableCellNumberToTensesNaming,
} from '../quiz-map-table-cell-number-to-tenses-naming';
import { VERBS_SHUFFLED } from '../verbs_shuffled';
import confetti, { Options } from 'canvas-confetti';

const ScMainRow = styled.div`
    font-size: 2.5vw;
    display: flex;
    align-items: center;
`;
const ScButton = styled(Antd.Button)`
    line-height: 1;
`;
const ScWordInSentenceRow = styled.div<{ $enable: boolean; }>`
    font-size: 2.5vw;
    display: flex;
    align-items: center;

    ${(props) => (props.$enable ? '' : css`
        filter: grayscale(1);
        pointer-events: none;
    `)}
    p {
        margin: 0;
    }
`;

const ScVerb = styled.div`
    background: #fff;
    box-shadow: 0 0 13px 0 rgba(0, 0, 0, 0.05);
    border-radius: 10px;
    padding: 0.5vw 2vw;
    display: block;
    position: relative;
    margin: 0 1.1vw 0 0;

    button {
        position: absolute;
        top: 0;
        left: 0;
        transform: translate(-35%, -35%);
        transform-origin: 50% 50%;
        margin: 0;
    }

    //&:before {
    //    content: '';
    //    width: 100%;
    //    height: 1px;
    //    position: absolute;
    //    display: block;
    //    background: #000;
    //    left: 50%;
    //    top: 50%;
    //    transform: translate(-50%, -50%);
    //}
    //&:after {
    //    content: '';
    //    height: 100%;
    //    width: 1px;
    //    position: absolute;
    //    display: block;
    //    background: #000;
    //    left: 50%;
    //    top: 50%;
    //    transform: translate(-50%, -50%);
    //}
`;

const ScModalContentContainer = styled.div`
    & p {
        margin: 0;
        font-size: 18px;
    }
`;
const ScTenseAndPronounce = styled.div`
    font-size: 1.1vw;
    width: 11vw;
    text-align: center;
    margin-right: 1.1vw;
`;

export function App() {
  const [isVerbModalOpen, setIsVerbModalOpen] = useState(false);
  const handleShowVerbModal = () => {
    setIsVerbModalOpen(true);
  };
  const handleCloseVerbModal = () => {
    setIsVerbModalOpen(false);
  };

  const [isHintModalOpen, setIsHintModalOpen] = useState(false);
  const handleShowHintModal = () => {
    setIsHintModalOpen(true);
  };
  const handleCloseHintModal = () => {
    setIsHintModalOpen(false);
  };

  const values = useUnit($values);
  const touched = useUnit($touched);
  const quiz = useUnit($quiz);
  const currentWordCorrectness = useUnit($currentWordCorrectness);
  const isSubmittedFirstStep = useUnit($isSubmittedFirstStep);
  const isSubmittedSecondStep = useUnit($isSubmittedSecondStep);
  const isDone = useUnit($done);
  const submitFirstStep = useUnit(eventSubmittedFirstStep);
  const submitSecondStep = useUnit(eventSubmittedSecondStep);

  const curVerb = VERBS_SHUFFLED[quiz.verbIndex];

  const isFirstStepDone = isSubmittedFirstStep && currentWordCorrectness.translate && currentWordCorrectness.simplePast;

  useEffect(() => {
    if (!isDone) return;
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
    };

    function fire(particleRatio: number, opts: Options | undefined) {
      void confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio)
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  }, [isDone])
  return (
    <Antd.ConfigProvider
      theme={{
        token: {
          // colorPrimary: '#00b96b',
        },
      }}
    >
      <Antd.Button
        type={'primary'}
        shape={'round'}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
          top: '1vw',
          left: 0,
          transform: 'translateX(calc(-100% + 100vw - 2vw))',
        }}
        size={'middle'}
        onClick={handleShowHintModal}
      >
        ? Tenses Matrix
      </Antd.Button>
      <Antd.Layout>
        <Content
          style={{
            padding: '0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <p>{`1/${String(VERBS_SHUFFLED.length)}`}</p>
          <Antd.Divider/>
          <ScMainRow>
            <ScVerb
              style={{
                lineHeight: '100%',
                paddingBottom: '0.9vw',
              }}
            >
              <Antd.Button
                type={'primary'}
                shape={'circle'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                icon={<Icons.InfoCircleOutlined/>}
                size={'middle'}
                onClick={handleShowVerbModal}
              />
              {curVerb.en}
            </ScVerb>
            <Antd.Space.Compact
              style={{
                width: '100%',
                height: '3vw',
              }}
            >
              <Input
                name={'translate'}
                status={
                  (
                    !currentWordCorrectness.translate
                    && isSubmittedFirstStep
                  )
                    ? 'error'
                    : undefined
                }
                value={values.translate}
                placeholder={'translate'}
                size={'large'}
                style={{
                  fontSize: '1.3vw',
                  width: '15vw',
                  background: currentWordCorrectness.translate
                  && isSubmittedFirstStep ? 'rgba(33,179,5,0.35)' : '#fff',
                }}
                onChange={eventHandleFieldChanged}
                onFocus={eventHandleFieldFocused}
                onBlur={eventHandleFieldBlurred}
              />
              <Antd.Input
                name={'simplePast'}
                status={
                  (
                    !currentWordCorrectness.simplePast
                    && isSubmittedFirstStep
                  )
                    ? 'error'
                    : undefined
                }
                value={values.simplePast}
                placeholder={'simple past'}
                size={'large'}
                style={{
                  fontSize: '1.3vw',
                  width: '15vw',
                  background: currentWordCorrectness.simplePast
                  && touched.simplePast
                  && isSubmittedFirstStep ? 'rgba(33,179,5,0.35)' : '',
                }}
                onChange={eventHandleFieldChanged}
                onFocus={eventHandleFieldFocused}
                onBlur={eventHandleFieldBlurred}
              />
              <ScButton
                type={'primary'}
                style={{
                  fontSize: '1.5vw',
                  width: '15vw',
                  height: '100%',
                }}
                onClick={() => {
                  submitFirstStep();
                }}
              >
                {'check'}
              </ScButton>
            </Antd.Space.Compact>
          </ScMainRow>
          <Antd.Divider/>
          <ScWordInSentenceRow
            $enable={ isFirstStepDone }
          >
            <ScVerb>
              {`${String(quiz.tensesIndex + 1)} / ${String(quiz.tensesList.length)}`}
            </ScVerb>
            <ScTenseAndPronounce>
              {
                `${
                  QuizMapTableCellNumberToTensesNaming[Number(
                    quiz.tensesList[quiz.tensesIndex].slice(0, 1),
                  )]
                } with "${
                  quizMapNumberToPronoun[Number(
                    quiz.tensesList[quiz.tensesIndex].slice(1, 2),
                  )]
                }" pronoun`
              }
              &nbsp;
            </ScTenseAndPronounce>
            <Antd.Space.Compact
              style={{
                alignItems: 'stretch',
                height: '3vw',
              }}
            >

              <Antd.Input
                name={'usageInSentence'}
                status={
                  (
                    !currentWordCorrectness.usageInSentence
                    && isSubmittedSecondStep
                    && isSubmittedFirstStep
                  )
                    ? 'error'
                    : undefined
                }
                value={values.usageInSentence}
                placeholder={'usage in sentence'}
                size={'large'}
                style={{
                  fontSize: '1.3vw',
                  width: '15vw',
                  background: currentWordCorrectness.usageInSentence
                  && touched.usageInSentence
                  && isSubmittedFirstStep
                  && isSubmittedSecondStep ? 'rgba(33,179,5,0.35)' : '',
                }}
                onChange={eventHandleFieldChanged}
                onFocus={eventHandleFieldFocused}
                onBlur={eventHandleFieldBlurred}
              />
              <ScButton
                type={'primary'}
                style={{
                  fontSize: '1.5vw',
                  width: '15vw',
                  height: 'auto',
                }}
                onClick={() => {
                  submitSecondStep();
                }}
              >
                {'check'}
              </ScButton>
            </Antd.Space.Compact>
          </ScWordInSentenceRow>
          {/* <pre> */}
          {/*   values:{ */}
          {/*   JSON.stringify(values, null, 2) */}
          {/* }<br/> */}
          {/*   currentWordCorrectness:{ */}
          {/*   JSON.stringify(currentWordCorrectness, null, 2) */}
          {/* }<br/> */}
          {/*   touched:{ */}
          {/*   JSON.stringify(touched, null, 2) */}
          {/* }<br/> */}
          {/* </pre> */}
          {/* <pre> */}
          {/*   { */}
          {/*     JSON.stringify(quiz, null, 2) */}
          {/*   } */}
          {/* </pre> */}
        </Content>
      </Antd.Layout>
      <Antd.Modal
        // title={'Basic Modal'}
        open={isVerbModalOpen}
        onOk={handleCloseVerbModal}
        onCancel={handleCloseVerbModal}
        footer={[
          <Antd.Button
            key={'button'}
            type={'primary'}
            onClick={handleCloseVerbModal}
          >
            {'Hide'}
          </Antd.Button>,
        ]}
        centered
      >
        <ScModalContentContainer>
          <p>Additional info: <i>{curVerb.addInfo}</i></p>
          <p>Перевод: <i>{curVerb.ru}</i></p>
          <p>Simple past: <i>{curVerb.simplePast}</i></p>
        </ScModalContentContainer>
      </Antd.Modal>
      <Antd.Modal
        centered
        // title={'Basic Modal'}
        open={isHintModalOpen}
        onOk={handleCloseHintModal}
        onCancel={handleCloseHintModal}
        footer={[
          <Antd.Button
            key={'button'}
            type={'primary'}
            onClick={handleCloseHintModal}
          >
            {'Hide'}
          </Antd.Button>,
        ]}
        width={'50vw'}
      >
        <img
          src={String(imageTensesMatrix)}
          alt=""
          width="100%"
          style={{ marginTop: '5vw' }}
        />
      </Antd.Modal>
    </Antd.ConfigProvider>
  );
}
