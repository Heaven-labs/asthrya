module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // react-native-reanimated/plugin must be the LAST plugin.
    // It rewrites our worklet functions so they can run on the UI thread.
    plugins: ["react-native-reanimated/plugin"],
  };
};
