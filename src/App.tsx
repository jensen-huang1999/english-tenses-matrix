import { Button, ConfigProvider, Space } from 'antd';
import React from 'react';

export function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          // colorPrimary: '#00b96b',
        },
      }}
    >
      <div>
        <Space
          wrap
        >
          <Button
            type="primary"
          >
            Primary Button
          </Button>
          <Button>Default Button</Button>
          <Button
            type="dashed"
          >
            Dashed Button
          </Button>
          <Button
            type="text"
          >
            Text Button
          </Button>
          <Button
            type="link"
          >
            Link Button
          </Button>
        </Space>
      </div>
    </ConfigProvider>
  );
}
