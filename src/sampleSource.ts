// 6 处修改，块间 4 行相同上下文。
// context: 0~2 → 6 hunk；3 → 2；4+ → 1

const blockGap = `
const GAP_A = 'unchanged'
const GAP_B = 'unchanged'
const GAP_C = 'unchanged'
const GAP_D = 'unchanged'
`

export const oldCounterSource = `import { FC, useMemo, useState } from 'react'

// [块1] 旧版文件头说明
export const Counter: FC = () => {
${blockGap}
  const [count, setCount] = useState(0)
${blockGap}
  const title = '旧版计数器'
${blockGap}
  const featureFlags = { enableIncrement: true, enableDecrement: false, enableReset: false, analyticsEndpoint: 'https://example.com/api/v2/analytics/events/counter/increment-only', displayLabel: 'Count' }
${blockGap}
  const summary = useMemo(() => \`当前计数为 \${count}，仅允许 +1\`, [count, featureFlags])
${blockGap}
  return (
    <div>
      <p>{title}</p>
      <p>{summary}</p>
${blockGap}
      <button onClick={() => setCount(count + 1)}>+1</button>
${blockGap}
    </div>
  )
}
`

export const newCounterSource = `import { FC, useMemo, useState } from 'react'

// [块1] 新版文件头说明
export const Counter: FC = () => {
${blockGap}
  const [count, setCount] = useState(0)
${blockGap}
  const title = '新版计数器'
${blockGap}
  const featureFlags = { enableIncrement: true, enableDecrement: true, enableReset: true, analyticsEndpoint: 'https://example.com/api/v3/analytics/events/counter/full-controls', displayLabel: 'Current Count' }
${blockGap}
  const summary = useMemo(() => \`当前计数为 \${count}，支持 +1 / -1 / Reset\`, [count, featureFlags])
${blockGap}
  return (
    <section>
      <p>{title}</p>
      <p>{summary}</p>
${blockGap}
      <button onClick={() => setCount(count - 1)}>-1</button>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
${blockGap}
    </section>
  )
}
`
