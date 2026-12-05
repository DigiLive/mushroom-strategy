import path from 'node:path';
import { fileURLToPath } from 'node:url';

import webpack from 'webpack';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config: webpack.Configuration = {
  entry: './src/mushroom-strategy.ts',
  output: {
    filename: 'mushroom-strategy.js',
    path: path.resolve(__dirname, 'dist'),
  },
  resolve: {
    extensions: ['.ts', '...'],
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: {
          loader: 'ts-loader',
          options: {
            configFile: 'tsconfig.app.json',
          },
        },
        exclude: /node_modules/,
      },
    ],
  },
  plugins: [
    new webpack.optimize.LimitChunkCountPlugin({
      maxChunks: 1,
    }),
  ],
};

export default config;
