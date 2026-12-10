import { CaretRightOutlined } from '@ant-design/icons';
import { Button, Space } from 'antd';
import { useUnit } from 'effector-react';
import React, { useState } from 'react';
import styled from 'styled-components';
import { $soundVolume, playQuizSound, soundVolumeChanged, type QuizSound } from '../quiz-sounds';

const Panel = styled.div`
  display: grid;
  gap: 12px;

  label {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-weight: 600;
  }

  input[type='range'] {
    width: 100%;
    min-height: 24px;
    margin: 0;
    accent-color: #1677ff;
  }
`;

export function SoundSettings() {
  const [volume, changeVolume] = useUnit([$soundVolume, soundVolumeChanged]);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const volumeText = volume === 0 ? '0% — звук выключен' : String(volume) + '%';

  async function preview(sound: QuizSound) {
    setPlaybackFailed(false);
    try {
      await playQuizSound(sound);
    } catch {
      setPlaybackFailed(true);
    }
  }

  return (
    <Panel
      lang="ru"
    >
      <label
        htmlFor="quiz-sound-volume"
      >
        Громкость звуков
        <span
          aria-hidden="true"
        >{volumeText}</span>
      </label>
      <input
        id="quiz-sound-volume"
        type="range"
        min={0}
        max={100}
        step={1}
        value={volume}
        aria-valuetext={volumeText}
        onChange={event => { changeVolume(event.currentTarget.valueAsNumber); }}
      />
      <Space
        wrap
      >
        <Button
          htmlType="button"
          icon={<CaretRightOutlined />}
          disabled={volume === 0}
          onClick={() => void preview('celebration')}
        >Звук успеха</Button>
        <Button
          htmlType="button"
          icon={<CaretRightOutlined />}
          disabled={volume === 0}
          onClick={() => void preview('error')}
        >Звук ошибки</Button>
      </Space>
      {playbackFailed && (
        <span
          role="alert"
        >Не удалось воспроизвести звук.</span>
      )}
    </Panel>
  );
}
