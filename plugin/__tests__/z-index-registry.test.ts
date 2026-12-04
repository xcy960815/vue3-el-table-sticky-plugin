import { afterEach, describe, expect, it } from 'vitest';
import { claimStickyZIndex, releaseStickyZIndex } from '../z-index-registry';

describe('claimStickyZIndex / releaseStickyZIndex', () => {
  const headers: HTMLElement[] = [];

  afterEach(() => {
    // 避免模块级的 activeStickyHeaders Map 在用例之间互相污染。
    headers.forEach((header) => releaseStickyZIndex(header));
    headers.length = 0;
  });

  function trackedHeader(): HTMLElement {
    const header = document.createElement('div');
    headers.push(header);
    return header;
  }

  it('uses the table-derived base z-index when nothing else is active', () => {
    const header = trackedHeader();
    expect(claimStickyZIndex(header, 10)).toBe(10);
  });

  it('bumps a later header above an already-active higher one so DOM order cannot win the stack', () => {
    const headerA = trackedHeader();
    const headerB = trackedHeader();

    expect(claimStickyZIndex(headerA, 10)).toBe(10);
    // headerB 的自身推导基准（5）低于 headerA 当前的 10，仍应被提升到比 headerA 更高。
    expect(claimStickyZIndex(headerB, 5)).toBe(11);
  });

  it('forgets a header once released, so it no longer influences later claims', () => {
    const headerA = trackedHeader();
    const headerB = trackedHeader();

    claimStickyZIndex(headerA, 10);
    releaseStickyZIndex(headerA);

    expect(claimStickyZIndex(headerB, 3)).toBe(3);
  });
});
