import '@ant-design/v5-patch-for-react-19';
import {attachLogger} from 'effector-logger';

if (process.env.NODE_ENV !== 'production') {
  attachLogger();
}

import './components';

