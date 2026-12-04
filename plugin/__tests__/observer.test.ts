import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStickyState } from './fixtures';
import type { ObserverManager as ObserverManagerType } from '../observer';

/**
 * 这个用例验证的是本轮重构的核心点：无论有多少张表格调用 attach()，
 * 共享的 document 级 MutationObserver 只应被实例化一次，并且只在最后一个
 * 订阅者完成清理后才真正 disconnect（而不是第一个表格卸载就断开）。
 *
 * observer.ts 把 sharedReparentObserver 作为模块级单例，所以每个用例都要
 * 用 vi.resetModules() + 动态 import 拿到一份全新的模块状态，避免用例间串味。
 */
describe('ObserverManager shared MutationObserver', () => {
  let observeMock: ReturnType<typeof vi.fn>;
  let disconnectMock: ReturnType<typeof vi.fn>;
  let mutationObserverCtor: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetModules();

    observeMock = vi.fn();
    disconnectMock = vi.fn();
    mutationObserverCtor = vi.fn().mockImplementation(() => ({
      observe: observeMock,
      disconnect: disconnectMock,
    }));

    vi.stubGlobal('MutationObserver', mutationObserverCtor);
    // ObserverManager.attach 还会挂 ResizeObserver，jsdom 默认不提供，这里只需要一个最小 stub。
    vi.stubGlobal(
      'ResizeObserver',
      vi.fn().mockImplementation(() => ({ observe: vi.fn(), disconnect: vi.fn() })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates exactly one MutationObserver for two table instances, and only disconnects after the last one cleans up', async () => {
    const { ObserverManager } = (await import('../observer')) as {
      ObserverManager: typeof ObserverManagerType;
    };

    const manager = new ObserverManager();
    const stateA = createStickyState();
    const stateB = createStickyState();

    manager.attach(
      stateA,
      () => undefined,
      () => undefined,
    );
    manager.attach(
      stateB,
      () => undefined,
      () => undefined,
    );

    expect(mutationObserverCtor).toHaveBeenCalledTimes(1);

    // 表格 A 卸载：共享 observer 仍需为表格 B 服务，不能断开。
    stateA.cleanups.forEach((cleanup) => cleanup());
    expect(disconnectMock).not.toHaveBeenCalled();

    // 表格 B 也卸载后，最后一个订阅者离开，共享 observer 才真正断开。
    stateB.cleanups.forEach((cleanup) => cleanup());
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  it('creates a fresh MutationObserver again after all subscribers were torn down', async () => {
    const { ObserverManager } = (await import('../observer')) as {
      ObserverManager: typeof ObserverManagerType;
    };

    const manager = new ObserverManager();
    const state = createStickyState();

    manager.attach(
      state,
      () => undefined,
      () => undefined,
    );
    state.cleanups.forEach((cleanup) => cleanup());
    expect(disconnectMock).toHaveBeenCalledTimes(1);

    const nextState = createStickyState();
    manager.attach(
      nextState,
      () => undefined,
      () => undefined,
    );

    expect(mutationObserverCtor).toHaveBeenCalledTimes(2);
  });
});
