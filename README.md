# TypeScript + Vite：用 JSX 写 DOM（迷你运行时）

## 简介

这个 Demo 说明：在**不引入 React** 的前提下，用 TypeScript 的 JSX 语法描述页面结构，通过自定义 `jsx-runtime` 生成原生 DOM 节点。重点是「用 JSX 代替手写 HTML 字符串拼接或 `innerHTML`」，**不包含**响应式、订阅、队列或任何同步通知计数器逻辑。

## 快速开始

### 环境要求

Node.js 18+（建议），本机已安装 pnpm。

### 运行

```bash
cd typescript-vite-jsx-dom-minimal-demo
pnpm install
pnpm dev
```

浏览器会打开开发页面。生产构建：

```bash
pnpm build
pnpm preview
```

## 概念讲解

### 第一部分：编译器如何把 JSX 变成函数调用

在 `tsconfig.json` 里配置：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "src"
  }
}
```

`jsxImportSource` 指向 `src`，因此 TypeScript 会生成对 `src/jsx-runtime` 的调用（开发模式还会走 `src/jsx-dev-runtime` 里的 `jsxDEV`）。你写的标签会被编译成 `jsx('div', { ... })` 或 `jsxs('ul', { ... })` 等形式，不需要 React 包。

### 第二部分：迷你运行时做了什么

`src/jsx-runtime.tsx` 里：

- `jsx` / `jsxs`：根据标签名 `document.createElement`，处理 `className`、`onClick` 等；
- 子节点可以是字符串、数字或其它 `Node`（包括函数组件返回的节点）；
- `Fragment`（`<>...</>`）用 `DocumentFragment` 承载多个子节点；
- `render(rootNode, container)` 把根节点挂到页面上的 `#app`。

下面是一段与「拼字符串」对等的思路对比（字符串方式仅作说明，本仓库主逻辑用 JSX）。

**用字符串拼接时（容易乱、容易忘记转义）：**

```javascript
const title = '标题';
const html = '<div class="card"><h1>' + title + '</h1></div>';
container.innerHTML = html;
```

**用 JSX 时（结构即代码，由运行时创建 DOM）：**

```tsx
function Card() {
  const title = '标题';
  return (
    <div className="card">
      <h1>{title}</h1>
    </div>
  );
}
```

### 第三部分：入口只做一次性渲染

`src/main.tsx` 在加载后调用一次 `render(<App />, root)`，没有 `useState`、没有订阅、没有 `set` 后 `notify`。按钮的 `onClick` 只是普通事件，与「响应式更新整棵树」无关。

## 完整示例

**`src/main.tsx`（节选）**

```tsx
import './style.css';
import { render } from './jsx-runtime';

function App() {
  return (
    <>
      <h1>用 JSX 代替拼 HTML 字符串</h1>
      <section className="card">
        <button type="button" onClick={() => window.alert('ok')}>
          点一下试试
        </button>
      </section>
    </>
  );
}

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('#app missing');
render(<App />, root);
```

**`jsx-runtime` 里 `render` 的含义：**

```tsx
export function render(node: Node, container: HTMLElement): void {
  container.replaceChildren(node);
}
```

整页只挂载一次；若你希望数据变了自动重绘，需要另外做状态与更新策略（那是另一个 Demo，例如带 signal 或虚拟 DOM 的版本）。

## 注意事项

- 本运行时非常精简，不做 diff、不批量更新，适合理解「JSX → DOM」这一条链路。
- 若项目名或路径包含 `src`，请保持 `jsxImportSource` 与 `paths` 与 `src/jsx-runtime.tsx` 一致。
- 与 `typescript-vite-mini-reactive-jsx-sync-notify-counter-demo` 的关系：那个仓库在同类 JSX 运行时之上叠加了「同步 notify」信号与计数器；本仓库只保留**纯 JSX + DOM**，便于单独学习。

## 完整讲解（中文）

这个 Demo 解决一件事：**不想用字符串拼 HTML，又想用接近 HTML 的写法组织界面**。

日常里有几种做法：直接写静态 HTML 文件、用模板引擎、用 `innerHTML` 拼字符串、或引入 React/Vue 等大框架。这里选的是中间层：**语法上像 React 的 JSX，但底层只有几十行代码，把标签变成 `createElement` 和文本节点**。

流程可以想成三步。第一步，你在 `.tsx` 里写 `<div className="x">`，TypeScript 根据 `jsx: "react-jsx"` 把它变成对 `jsx` 函数的调用。第二步，你的 `src/jsx-runtime` 实现这个 `jsx` 函数，真正去创建 DOM。第三步，`render` 把得到的根节点塞进页面里的一个容器（例如 `#app`）。

这和「同步 notify 计数器」Demo 的差别是：**这里没有「数据变了自动再执行一遍 render」**。按钮点击只是弹窗，页面不会因为没有状态机而变复杂。如果你已经理解了这个最小 Demo，再去看带 signal 的仓库，会看到「同样的 JSX，外面包了一层订阅和重绘」。

目录名里的 `typescript-vite-jsx-dom-minimal` 表示：TypeScript + Vite 构建，JSX 直接对接 DOM，且实现保持最小。这样别人只看目录名也能判断：要找的是「纯 JSX 转 DOM」而不是「响应式计数器」。
