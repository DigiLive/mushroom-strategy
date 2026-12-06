import { merge } from 'webpack-merge';

import common from './webpack.common.mts';

const config = merge(common, {
  mode: 'production',
  output: {
    clean: true,
  },
});

export default config;
