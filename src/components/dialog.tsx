import { CloseOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import React, { useId, useLayoutEffect, useRef } from 'react';
import styled from 'styled-components';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  width?: React.CSSProperties['width'];
  style?: React.CSSProperties;
  children: React.ReactNode;
};

const Frame = styled.dialog`
  position: fixed;
  inset: 0;
  margin: auto;
  box-sizing: border-box;
  height: fit-content;
  max-width: calc(100vw - 2rem);
  max-height: calc(100vh - 2rem);
  max-height: calc(100dvh - 2rem);
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: #fff;
  color: rgba(0, 0, 0, 0.88);
  font: inherit;
  overflow: auto;
  overscroll-behavior: contain;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);

  &::backdrop {
    background: rgba(0, 0, 0, 0.45);
    overflow: auto;
    overscroll-behavior: contain;
  }

  > header {
    position: sticky;
    z-index: 1;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px 8px 24px;
    background: #fff;
  }

  h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
  }

  > .dialog-content {
    padding: 0 24px 20px;
  }
`;

function isBackdrop(event: React.MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
}

export function Dialog({ open, onClose, title, width = 520, style, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPress = useRef(false);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;

    dialog.showModal();
    return () => { dialog.close(); };
  }, [open]);

  return (
    <Frame
      ref={ref}
      aria-labelledby={titleId}
      style={{ width, ...style }}
      onClose={event => {
        if (open && !event.currentTarget.open) onClose();
      }}
      onPointerDown={event => { backdropPress.current = isBackdrop(event); }}
      onClick={event => {
        if (backdropPress.current && isBackdrop(event)) onClose();
        backdropPress.current = false;
      }}
    >
      <header>
        <h2
          id={titleId}
        >{title}</h2>
        <Button
          type="text"
          htmlType="button"
          aria-label="Закрыть"
          icon={<CloseOutlined />}
          onClick={onClose}
        />
      </header>
      <div
        className="dialog-content"
      >
        {open && children}
      </div>
    </Frame>
  );
}
