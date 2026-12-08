const assert = require("assert");
const path = require("path");
const { transformFileSync } = require("@babel/core");
const interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
const slicedToArray = require("@babel/runtime/helpers/slicedToArray");

const source = path.resolve(__dirname, "../src/pickers/CatchmentPicker.js");
const { code } = transformFileSync(source, {
  presets: [["@babel/preset-env", { modules: "commonjs" }], "@babel/preset-react"],
});

let capturedQuery;
let capturedVariables;
let capturedOptions;
const react = {
  __esModule: true,
  default: { createElement: () => null },
  useState: () => ["", () => {}],
};
const core = {
  Autocomplete: () => null,
  useModulesManager: () => ({}),
  useTranslations: () => ({ formatMessage: (id) => id }),
  useGraphqlQuery: (query, variables, options) => {
    capturedQuery = query;
    capturedVariables = variables;
    capturedOptions = options;
    return { data: null, isLoading: false, error: null };
  },
};
const localRequire = (moduleName) => {
  if (moduleName === "react") return react;
  if (moduleName === "@openimis/fe-core") return core;
  if (moduleName === "@babel/runtime/helpers/interopRequireDefault") {
    return interopRequireDefault;
  }
  if (moduleName === "@babel/runtime/helpers/slicedToArray") return slicedToArray;
  if (moduleName.startsWith("@babel/runtime/helpers/")) return require(moduleName);
  throw new Error(`Unexpected module: ${moduleName}`);
};

const moduleUnderTest = { exports: {} };
// eslint-disable-next-line no-new-func
Function("exports", "module", "require", code)(moduleUnderTest.exports, moduleUnderTest, localRequire);
const CatchmentPicker = moduleUnderTest.exports.default;

CatchmentPicker({
  district: { uuid: "district-uuid" },
  multiple: true,
  onChange: () => {},
});

assert.match(capturedQuery, /districtUuid: \$districtUuid/);
assert.deepStrictEqual(capturedVariables, {
  search: "",
  districtUuid: "district-uuid",
});
assert.deepStrictEqual(capturedOptions, { skip: false });

CatchmentPicker({ onChange: () => {} });
assert.deepStrictEqual(capturedVariables, {
  search: "",
  districtUuid: undefined,
});
assert.deepStrictEqual(capturedOptions, { skip: true });

console.log("CatchmentPicker tests passed");
