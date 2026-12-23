import '@testing-library/jest-dom/vitest';
import * as axeMatchers from 'vitest-axe/matchers';
import 'vitest-axe/extend-expect';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';

expect.extend(axeMatchers);
afterEach(cleanup);

// esbuild-wasm 加载时校验 new TextEncoder().encode('') instanceof Uint8Array；
// jsdom 里 Node 的 TextEncoder 返回的 Uint8Array 与测试环境的 Uint8Array 不同源，这里包一层转换。
const HostTextEncoder = globalThis.TextEncoder;
if (HostTextEncoder && !(new HostTextEncoder().encode('') instanceof Uint8Array)) {
  class RealmTextEncoder extends HostTextEncoder {
    encode(input?: string) {
      return Uint8Array.from(super.encode(input ?? ''));
    }
  }
  globalThis.TextEncoder = RealmTextEncoder as typeof TextEncoder;
}

// jsdom 缺少的浏览器 API
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (q: string) => ({
    matches: false,
    media: q,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  }),
});
class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver: typeof RO }).ResizeObserver = RO;
Element.prototype.scrollIntoView = () => {};
Element.prototype.scrollTo = () => {};
// CodeMirror 测量文字时用到，jsdom 没有实现
Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () => new DOMRect();
