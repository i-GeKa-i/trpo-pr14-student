import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { URL } from 'node:url'
import { ESLint } from 'eslint'
import bugs from '../dataset/bug_cases.json' with { type: 'json' }

const eslint = new ESLint()
const examples = {
  B01: {
    path: 'src/App.vue',
    rule: 'vue/no-restricted-syntax',
    from: '{{ visibleCount }}',
    to: '{{ items.filter(item => item.status === currentFilter).length + items.filter(item => item.status === currentFilter).length }}',
  },
  B02: {
    path: 'src/components/ItemCard.vue',
    rule: 'vue/no-mutating-props',
    from: "const emit = defineEmits(['remove-task'])",
    to: "const emit = defineEmits(['remove-task'])\nprops.item.title = 'Изменённый prop'",
  },
  B03: {
    path: 'src/components/ItemList.vue',
    rule: 'vue/no-restricted-syntax',
    from: 'v-for="item in items"\n      :key="item.id"',
    to: 'v-for="(item, index) in items"\n      :key="index"',
  },
}

for (const { id, description } of bugs.filter(({ id }) => id !== 'B04')) {
  test(id + ' ' + description, async () => {
    const { path, rule, from, to } = examples[id]
    const source = (await readFile(new URL('../' + path, import.meta.url), 'utf8')).replaceAll('\r\n', '\n')
    const [original] = await eslint.lintText(source, { filePath: path })
    assert.deepEqual(original.messages, [])

    const defective = source.replace(from, to)
    assert.notEqual(defective, source)
    const [result] = await eslint.lintText(defective, { filePath: path })
    assert.ok(result.messages.some(({ ruleId }) => ruleId === rule))
  })
}
