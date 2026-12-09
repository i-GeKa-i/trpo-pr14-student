import vue from 'eslint-plugin-vue'

const filterInTemplate = {
  selector: 'CallExpression[callee.type="MemberExpression"][callee.property.name="filter"]',
  message: 'Вычисляйте отфильтрованный список вне шаблона.',
}

export default [
  { ignores: ['dist/**'] },
  ...vue.configs['flat/essential'],
  {
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
    },
  },
  {
    files: ['src/**/*.{js,vue}'],
    languageOptions: {
      globals: { fetch: 'readonly', URLSearchParams: 'readonly', window: 'readonly' },
    },
  },
  {
    files: ['scripts/*.mjs'],
    languageOptions: {
      globals: { console: 'readonly', performance: 'readonly', process: 'readonly' },
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/no-restricted-syntax': ['error', filterInTemplate],
    },
  },
  {
    files: ['src/components/ItemList.vue'],
    rules: {
      'vue/no-restricted-syntax': [
        'error',
        filterInTemplate,
        {
          selector: 'VAttribute[key.name.name="bind"][key.argument.name="key"] > VExpressionContainer > Identifier',
          message: 'Используйте идентификатор записи item.id в качестве ключа карточки.',
        },
      ],
    },
  },
]
