import * as Icons from '@ant-design/icons';
import * as Antd from 'antd';
import { Content } from 'antd/es/layout/layout';
import { useStoreMap } from 'effector-react';
import React, {
  useEffect,
  useState,
} from 'react';
import styled, { css } from 'styled-components';
import { DICT_COOKED_VERBS } from '../dict-cooked-verbs';
import {
  $form,
  handleBlur,
  handleChange,
  handleFocus, submittedSecondStep, submittedFirstStep,
} from '../form';
import '../quiz';

const ScMainRow = styled.div`
    font-size: 2.5vw;
    display: flex;
    align-items: center;
`;
const ScButton = styled(Antd.Button)`
    line-height: 1;
`;
const ScWordInSentenceRow = styled.div<{ $disable: boolean; }>`
    font-size: 2.5vw;
    display: flex;
    align-items: center;

    ${(props) => (props.$disable ? css`
        filter: grayscale(1);
        pointer-events: none;
    ` : '')}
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
    margin: 0 20px 0 0;

    button {
        position: absolute;
        top: 0;
        left: 0;
        transform: translate(-35%, -35%);
        transform-origin: 50% 50%;
        margin: 0;
    }
`;

export function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    // confetti({
    //   particleCount: 100,
    //   spread: 70,
    //   origin: { y: 0.6 },
    // });
  }, []);

  const value = useStoreMap({
    store: $form,
    keys: [],
    fn: (values) => values,
  });
  return (
    <Antd.ConfigProvider
      theme={{
        token: {
          // colorPrimary: '#00b96b',
        },
      }}
    >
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
          <p>{`1/${DICT_COOKED_VERBS.length}`}</p>
          <Antd.Divider />
          <ScMainRow>
            <ScVerb>
              <Antd.Button
                type={'primary'}
                shape={'circle'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                icon={<Icons.InfoCircleOutlined />}
                size={'middle'}
                onClick={showModal}
              />
              {'have'}
            </ScVerb>
            <Antd.Space.Compact
              style={{
                width: '100%',
                height: '3vw',
              }}
            >
              <Antd.Input
                name={'translate'}
                status={(value.errors.translate && value.touched.translate)
                  ? 'error'
                  : undefined}
                value={value.values.translate}
                placeholder={'перевод'}
                size={'large'}
                style={{
                  fontSize: '1.3vw',
                  width: '15vw',
                }}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
              <Antd.Input
                name={'simplePast'}
                status={(value.errors.simplePast && value.touched.simplePast)
                  ? 'error'
                  : undefined}
                value={value.values.simplePast}
                placeholder={'simple past'}
                size={'large'}
                style={{
                  fontSize: '1.3vw',
                  width: '15vw',
                }}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
              <ScButton
                type={'primary'}
                style={{
                  fontSize: '1.5vw',
                  width: '15vw',
                  height: '100%',
                }}
                onClick={() => submittedFirstStep($form.getState())}
              >
                {'meaning check'}
              </ScButton>
            </Antd.Space.Compact>
          </ScMainRow>
          <Antd.Divider />
          <ScWordInSentenceRow
            $disable={
              !Boolean(value.values.translate)
              || !Boolean(value.values.simplePast)
            }
          >
            <ScVerb>
              {'1 / 9'}
            </ScVerb>
            <p>
              {'он говорит -'}
              &nbsp;
            </p>
            <Antd.Space.Compact
              style={{ alignItems: 'stretch', height: '3vw' }}
            >
              <Antd.Input
                placeholder={'перевод'}
                size={'large'}
                style={{
                  fontSize: '1.3vw',
                  width: '15vw',
                }}
              />
              <ScButton
                type={'primary'}
                style={{
                  fontSize: '1.5vw',
                  width: '15vw',
                  height: 'auto',
                }}
                onClick={() => submittedSecondStep()}
              >
                {'check'}
              </ScButton>
            </Antd.Space.Compact>
          </ScWordInSentenceRow>
          {/* {'1/9 Вопрос в будущем с we'} */}
          {/* <Input */}
          {/*   placeholder={'вопрос со словом have'} */}
          {/*   size={'large'} */}
          {/*   style={{ */}
          {/*     fontSize: '1.5vw', */}
          {/*     width: '25vw', */}
          {/*     textAlign: 'center', */}
          {/*   }} */}
          {/* /> */}
          <pre>
            {
              JSON.stringify(value, null, 2)
            }
          </pre>
        </Content>
      </Antd.Layout>
      <Antd.Modal
        title={'Basic Modal'}
        open={isModalOpen}
        onOk={handleOk}
        footer={[
          <Antd.Button
            key={'button'}
            type={'primary'}
            onClick={handleOk}
          >
            {'Hide'}
          </Antd.Button>,
        ]}
      >
        <p>{'Some contents...'}</p>
        <p>{'Some contents...'}</p>
        <p>{'Some contents...'}</p>
      </Antd.Modal>
    </Antd.ConfigProvider>
  );
}
