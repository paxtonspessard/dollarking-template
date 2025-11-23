module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.ts', '.android.ts', '.ts', '.ios.tsx', '.android.tsx', '.tsx', '.jsx', '.js', '.json'],
        alias: {
          '@': './src',
          '@features': './src/features',
          '@shared': './src/shared',
          '@platform': './src/platform',
          '@core': './src/core',
          '@navigation': './src/navigation',
          '@store': './src/store',
          '@theme': './src/theme',
          '@config': './config',
          '@assets': './src/assets',
        },
      },
    ],
    ],
  };
};
