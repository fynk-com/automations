import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/', 'build/', 'zapierwrapper.js', 'definition.json'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // Zapier records each function's arity in definition.json (`$func$<arity>$f$`), so unused
      // (z, bundle) parameters must stay; prefix them with `_` instead.
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
);
