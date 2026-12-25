import { describe, expect, it } from 'vitest';
import { ScrollContainerResolver } from '../scroll-container';

/**
 * 回归测试，对应 GitHub issue #3（"vue-element-plus-admin 里面用不了这个插件"）：
 * TypeError: Failed to execute 'getComputedStyle' on 'Window': parameter 1 is not of type 'Element'.
 *
 * 该 issue 的原始复现代码在提交时被 GitHub 的 HTML 清洗机制整段抹掉，已经无法还原，
 * 但报告者的描述和作者当时的回复（"核心代码就是一个 class"）都指向重构前的单文件
 * table-sticky.ts 实现。这里复现的是同类缺陷最典型的触发场景——多层嵌套的可滚动祖先
 * （vue-element-plus-admin 的布局就是 .layout-body > .layout-page > .page-content >
 * .not-layout-page 这种嵌套结构，其中不止一层设置了 overflow-y: auto）以及表格在挂载时
 * 父节点链不完整的情况，用于确认当前 ScrollContainerResolver 的实现不会把非 Element
 * 值（window、null）传给 getComputedStyle。
 */
describe('ScrollContainerResolver nested-layout regression (issue #3)', () => {
  it('picks the nearest scrollable ancestor when multiple ancestors have overflow-y: auto', () => {
    const resolver = new ScrollContainerResolver();

    const layoutBody = document.createElement('div');
    const layoutPage = document.createElement('div');
    const pageContent = document.createElement('div');
    const notLayoutPage = document.createElement('div');
    const tableElement = document.createElement('div');

    layoutBody.style.overflow = 'hidden';
    layoutPage.style.overflow = 'hidden';
    // 像 vue-element-plus-admin 一样，这两层祖先都设置了 overflow-y: auto。
    pageContent.style.overflowY = 'auto';
    notLayoutPage.style.overflowY = 'auto';

    layoutBody.append(layoutPage);
    layoutPage.append(pageContent);
    pageContent.append(notLayoutPage);
    notLayoutPage.append(tableElement);
    document.body.append(layoutBody);

    const context = resolver.resolve(undefined, tableElement);

    expect(context).toBeDefined();
    // 离表格最近的可滚动祖先是 notLayoutPage，不应该越过它选中更外层的 pageContent。
    expect(context?.element).toBe(notLayoutPage);
    expect(context?.isWindow).toBe(false);

    layoutBody.remove();
  });

  it('falls back to the document scroll element without touching window when no ancestor scrolls', () => {
    const resolver = new ScrollContainerResolver();

    const wrapperA = document.createElement('div');
    const wrapperB = document.createElement('div');
    const tableElement = document.createElement('div');

    // 所有祖先都没有设置可滚动的 overflow，链条会一直走到 document.body。
    wrapperA.append(wrapperB);
    wrapperB.append(tableElement);
    document.body.append(wrapperA);

    const context = resolver.resolve(undefined, tableElement);

    expect(context).toBeDefined();
    expect(context?.isWindow).toBe(true);
    // 回退结果必须是一个真实的 Element（document.scrollingElement 或 documentElement），
    // 绝不能是 window 本身——这正是 issue #3 报错的那种非 Element 参数。
    expect(context?.element).toBeInstanceOf(HTMLElement);

    wrapperA.remove();
  });

  it('falls back safely when the table has no parent at all (detached node)', () => {
    const resolver = new ScrollContainerResolver();
    const detachedTable = document.createElement('div');

    // 不挂载到 document 上，模拟表格在卸载过程中、父节点链已经不完整时仍被解析的情况。
    expect(() => resolver.resolve(undefined, detachedTable)).not.toThrow();

    const context = resolver.resolve(undefined, detachedTable);
    expect(context?.isWindow).toBe(true);
    expect(context?.element).toBeInstanceOf(HTMLElement);
  });
});
