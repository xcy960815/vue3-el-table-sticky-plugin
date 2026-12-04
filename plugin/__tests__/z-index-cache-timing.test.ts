import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StickyController } from '../controller';
import { StickyRenderer } from '../renderer';
import { createStickyState } from './fixtures';

describe('cachedZIndex invalidation timing', () => {
  let rafSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // refreshLayout() 内部会调用 requestUpdate()，这里只关心它是否被调度，
    // 不需要真的执行渲染回调。
    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  });

  afterEach(() => {
    rafSpy.mockRestore();
  });

  it('refreshLayout (resize-driven) does NOT invalidate cachedZIndex', () => {
    const controller = new StickyController();
    const state = createStickyState({ cachedZIndex: 42 });

    // 模拟吸顶期间持续触发 ResizeObserver -> refreshLayout 的场景。
    controller.refreshLayout(state);
    controller.refreshLayout(state);
    controller.refreshLayout(state);

    expect(state.cachedZIndex).toBe(42);
  });

  it('renderer.reset (leaving sticky) invalidates cachedZIndex', () => {
    const renderer = new StickyRenderer();
    const state = createStickyState({
      phase: 'stuck',
      addedFixedClass: true,
      cachedZIndex: 42,
      appliedZIndex: 42,
    });
    state.tableHeaderElement.classList.add(state.appliedActiveClass);

    renderer.reset(state);

    expect(state.cachedZIndex).toBeNull();
    expect(state.phase).toBe('inactive');
  });
});
