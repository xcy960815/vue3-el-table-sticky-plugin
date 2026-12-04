import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ObserverManager } from '../observer';
import { createStickyState } from './fixtures';

/**
 * 复现并验证修复的问题：当吸顶绑定的滚动容器（scrollContext）是某个内部容器
 * （而不是 window）时，滚动“这个内部容器之外”的祖先（典型场景是整个页面）
 * 也必须触发一次重新计算——否则表头会停留在上一次内部滚动算出的视口坐标上，
 * 和随页面一起移动的表体错位、重叠。
 *
 * scroll 事件不冒泡，所以关键是 window 上的捕获阶段监听器能拦到页面内任意
 * 元素（包括与 scrollContext.element 无关的外层容器）派发的 scroll 事件。
 */
describe('ObserverManager nested scroll handling', () => {
  beforeEach(() => {
    // jsdom 默认没有 ResizeObserver，attach() 内部会用到，这里给一个最小 stub。
    vi.stubGlobal(
      'ResizeObserver',
      vi.fn().mockImplementation(() => ({ observe: vi.fn(), disconnect: vi.fn() })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('an outer page scroll (unrelated to scrollContext.element) still triggers requestUpdate', () => {
    const manager = new ObserverManager();
    // 默认 fixture 的 scrollContext 不是 window（isWindow: false），
    // 模拟"吸顶跟随某个内部容器，而页面本身还有另一层滚动"的嵌套场景。
    const state = createStickyState();
    const requestUpdate = vi.fn();

    manager.attach(state, requestUpdate, () => undefined);

    const outerScrollable = document.createElement('div');
    document.body.appendChild(outerScrollable);
    outerScrollable.dispatchEvent(new Event('scroll'));

    expect(requestUpdate).toHaveBeenCalled();
  });

  it('cleanup removes the capture-phase window listener so later outer scrolls are ignored', () => {
    const manager = new ObserverManager();
    const state = createStickyState();
    const requestUpdate = vi.fn();

    manager.attach(state, requestUpdate, () => undefined);
    state.cleanups.forEach((cleanup) => cleanup());

    const outerScrollable = document.createElement('div');
    document.body.appendChild(outerScrollable);
    outerScrollable.dispatchEvent(new Event('scroll'));

    expect(requestUpdate).not.toHaveBeenCalled();
  });

  it('does not add an extra window scroll listener when the scroll container already is window', () => {
    const manager = new ObserverManager();
    const state = createStickyState({
      scrollContext: { element: document.documentElement, isWindow: true },
    });
    const addSpy = vi.spyOn(window, 'addEventListener');
    const requestUpdate = vi.fn();

    manager.attach(state, requestUpdate, () => undefined);

    const captureScrollCalls = addSpy.mock.calls.filter(
      ([type, , options]) =>
        type === 'scroll' && (options as AddEventListenerOptions)?.capture === true,
    );
    expect(captureScrollCalls).toHaveLength(0);
  });
});
