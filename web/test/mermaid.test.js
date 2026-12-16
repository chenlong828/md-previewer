// Mermaid NodeView 回归测试：同一文档里的多个图表各自维护渲染序号，
// 异步渲染结果不能互相判为过期而丢弃。
import test from 'node:test'
import assert from 'node:assert/strict'
import mermaid from 'mermaid'

import { bootCore } from './support/dom.js'

const DOC = [
    '```mermaid',
    'flowchart LR',
    '  A-->B',
    '```',
    '',
    '```mermaid',
    'flowchart LR',
    '  C-->D',
    '```',
    '',
    '```mermaid',
    'flowchart LR',
    '  E-->F',
    '```',
    '',
].join('\n')

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(predicate, timeout = 1000) {
    const start = Date.now()
    while (Date.now() - start < timeout) {
        if (predicate()) return true
        await wait(10)
    }
    return predicate()
}

test('多个 Mermaid 围栏各自显示渲染结果', async () => {
    const core = await bootCore()
    const pending = []
    const originalRender = mermaid.render
    mermaid.render = (id, code) => new Promise((resolve) => pending.push({ id, code, resolve }))

    try {
        await core.ops.init({ markdown: DOC, opts: { theme: 'light', baseDir: core.baseDir } })
        assert.equal(await waitFor(() => pending.length === 3), true, '三张图都应发起渲染')

        for (const item of pending) item.resolve({ svg: `<svg data-render="${item.id}"></svg>` })
        const allRendered = await waitFor(
            () => core.document.querySelectorAll('[data-type="diagram"] .mermaid-svg svg').length === 3,
        )
        const diagrams = [...core.document.querySelectorAll('[data-type="diagram"]')]
        assert.equal(diagrams.length, 3)
        assert.deepEqual(
            diagrams.map((diagram) => Boolean(diagram.querySelector('.mermaid-svg svg'))),
            [true, true, true],
            allRendered ? '每张图都应保留自己的渲染结果' : '异步渲染不能因共享序号被丢弃',
        )
        assert.deepEqual(
            diagrams.map((diagram) => diagram.querySelector('.mermaid-error').textContent),
            ['', '', ''],
        )
    } finally {
        mermaid.render = originalRender
        core.cleanup()
    }
})
