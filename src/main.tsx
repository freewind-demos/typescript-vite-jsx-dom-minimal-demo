import './style.css';
import { render } from './jsx-runtime';

/**
 * 用 JSX 描述界面，运行时创建真实 DOM。
 * 本 Demo 只做一次性渲染，不含响应式、订阅或队列。
 */

function App() {
  return (
    <>
      <h1>用 JSX 代替拼 HTML 字符串</h1>
      <p className="tag">TypeScript react-jsx + 自定义 jsx-runtime → 原生 DOM（非 React）</p>
      <section className="card">
        <h2>为什么不用字符串？</h2>
        <ul>
          <li>结构一眼能看懂，和 HTML 一样嵌套</li>
          <li>属性是对象，不用操心引号转义</li>
          <li>子节点和变量用 {'{ }'} 插进去即可</li>
        </ul>
        <button
          type="button"
          className="primary"
          onClick={() => {
            window.alert('事件来自 JSX 的 onClick，底层是 addEventListener');
          }}
        >
          点一下试试
        </button>
      </section>
    </>
  );
}

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('#app missing');
render(<App />, root);
