/**
 * Basic Detox configuration. Adjust devices as necessary for your environment.
 */
module.exports = {
  testRunner: 'jest',
  runnerConfig: 'tests/e2e/jest.config.js',
  configurations: {
    ios: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 14'
      }
    },
    android: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel_5'
      }
    }
  }
};