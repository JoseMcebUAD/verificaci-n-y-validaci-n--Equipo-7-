// Entorno de pruebas de jest-expo (React Native) con el adaptador de Allure (allure-jest).
// Solo lo usa jest.allure.config.js; `npm test` sigue con la configuración normal.
const { createJestEnvironment } = require("allure-jest/factory");
const ReactNativeEnv = require("react-native/jest/react-native-env");

module.exports = createJestEnvironment(ReactNativeEnv);
