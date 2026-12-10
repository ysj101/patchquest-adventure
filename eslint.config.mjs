// コード品質の機械的な基準。人やAIが書いたコードを同じ物差しで止める。
// 導入時点で残っていた違反は eslint-suppressions.json に件数ごと記録してあり、
// 同じファイル・同じルールの違反が増えたときだけ失敗する。直したら `pnpm run lint:prune` で記録を減らす。
import eslint from '@eslint/js';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import sonarjs from 'eslint-plugin-sonarjs';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import { join } from 'node:path';
import tseslint from 'typescript-eslint';

const PRODUCT = ['game/**'];
const TESTS = ['tests/**'];
const layerZones = [{
  target: './game',
  from: '.',
  except: ['./game', './node_modules'],
  message: 'ゲームは game/ 内のコードだけを参照します。',
}];

export default defineConfig(
  includeIgnoreFile(join(import.meta.dirname, '.gitignore')),
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  sonarjs.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { 'import-x': importX },
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver()],
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // 大きさと複雑さ
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true, IIFEs: true }],
      complexity: ['error', { max: 15 }],
      'max-depth': ['error', { max: 4 }],
      'max-params': ['error', { max: 6 }],
      'sonarjs/cognitive-complexity': ['error', 15],

      // 読みやすさと事故の防止
      'id-length': ['error', { min: 2, properties: 'never', exceptions: ['_', 'i', 'j'] }],
      eqeqeq: 'error',
      'no-else-return': 'error',
      'no-param-reassign': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: 'TSEnumDeclaration', message: 'enum は使わない。as const のオブジェクトか文字列リテラルのユニオン型にする。' },
      ],

      // 型の決め付けは検査されないまま誤った型を通すので、型ガードか絞り込みで型を確かめる（as const は使ってよい）
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],

      // 依存関係
      'import-x/no-cycle': 'error',

      // このリポジトリの書き方に合わせる
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      // `() => ctx.navigate(...)` や早期 return の `return void root.append(...)` は使ってよい
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true, ignoreVoidOperator: true }],
      '@typescript-eslint/no-meaningless-void-operator': 'off',
      'sonarjs/void-use': 'off',
      // 既定の sort() や String#match で足りる箇所まで指摘して煩い
      'sonarjs/no-alphabetical-sort': 'off',
      'sonarjs/different-types-comparison': 'off',
      'sonarjs/prefer-regexp-exec': 'off',
      // @typescript-eslint/no-deprecated と同じ指摘。AWS CDK 向けのルールはこのリポジトリに当てはまらない
      'sonarjs/deprecation': 'off',
      ...Object.fromEntries(Object.keys(sonarjs.rules).filter((name) => name.startsWith('aws-')).map((name) => [`sonarjs/${name}`, 'off'])),
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: PRODUCT,
    rules: {
      'import-x/no-restricted-paths': ['error', { zones: layerZones }],
    },
  },
  {
    // テストは前提・操作・確認を1つの関数に並べるほうが読みやすいので、関数の長さは問わない
    files: TESTS,
    rules: {
      'max-lines-per-function': 'off',
    },
  },
);
