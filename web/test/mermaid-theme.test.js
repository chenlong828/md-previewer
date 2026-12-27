// Mermaid 13 升级回归：base 主题变量贯穿首屏渲染与主题切换；
// plugin-diagram 会在 schema 初始化时重设 Mermaid 配置，必须在编辑器创建后重放主题。
import test from 'node:test'
import assert from 'node:assert/strict'

import { bootCore } from './support/dom.js'

const DOC = '```mermaid\nflowchart LR\n  A[甲] --> B[乙]\n```\n'
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(predicate, timeout = 5000) {
    const start = Date.now()
    while (Date.now() - start < timeout) {
        if (predicate()) return true
        await wait(20)
    }
    return predicate()
}

test('Mermaid 13 主题变量在首屏与主题切换后生效', async () => {
    const core = await bootCore()
    // Mermaid 13 优先用 canvas 量字；jsdom 没有该 API，改为让 Mermaid 使用内置字体表。
    const originalGetContext = core.window.HTMLCanvasElement?.prototype.getContext
    if (originalGetContext) core.window.HTMLCanvasElement.prototype.getContext = () => null
    const svg = () => core.document.querySelector('[data-type="diagram"] svg')

    try {
        await core.ops.init({ markdown: DOC, opts: { theme: 'light', baseDir: core.baseDir } })
        assert.equal(await waitFor(() => svg() !== null), true, 'Mermaid 13 应完成首屏渲染')
        assert.equal(svg().getAttribute('data-mermaid-version'), '13.0.0')
        assert.match(svg().getAttribute('style'), /--mermaid-primaryColor,#eef4ff/)
        assert.match(svg().getAttribute('style'), /--mermaid-fontSize,13px/)
        assert.equal(core.document.querySelector('[data-type="diagram"] .mermaid-error').textContent, '')

        core.ops.setTheme({ theme: 'dark' })
        assert.equal(await waitFor(() => (svg()?.getAttribute('style') || '').includes('--mermaid-primaryColor,#1e293b')), true, '主题切换后图应重绘为深色变量')
        assert.match(svg().getAttribute('style'), /--mermaid-lineColor,#94a3b8/)
        assert.equal(core.document.querySelector('[data-type="diagram"] .mermaid-error').textContent, '')
    } finally {
        if (originalGetContext) core.window.HTMLCanvasElement.prototype.getContext = originalGetContext
        core.cleanup()
    }
})
