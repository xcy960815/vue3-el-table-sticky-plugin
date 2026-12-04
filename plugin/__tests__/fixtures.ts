import type {
  ResolvedStickyOptions,
  ScrollContext,
  StickyState,
  StyleSnapshot,
  TableElements,
} from '../type';

/**
 * @description 构建测试所需的最小 Element Plus 表格 DOM 结构。
 * @returns {TableElements} 可直接用于 StickyState 的表格元素集合。
 */
export function createTableElements(): TableElements {
  const tableElement = document.createElement('div');
  const tableHeaderElement = document.createElement('div');
  const tableInnerWrapperElement = document.createElement('div');
  const tableBodyElement = document.createElement('div');

  tableHeaderElement.classList.add('el-table__header-wrapper');
  tableInnerWrapperElement.classList.add('el-table__inner-wrapper');
  tableBodyElement.classList.add('el-table__body-wrapper');

  tableInnerWrapperElement.append(tableHeaderElement, tableBodyElement);
  tableElement.append(tableInnerWrapperElement);
  document.body.append(tableElement);

  return { tableElement, tableHeaderElement, tableInnerWrapperElement, tableBodyElement };
}

const defaultStyleSnapshot = (): StyleSnapshot => ({
  header: { left: '', position: '', right: '', top: '', transition: '', width: '', zIndex: '' },
  placeholder: { display: '', height: '' },
});

const defaultOptions = (): ResolvedStickyOptions => ({
  offsetTop: 0,
  scrollTarget: undefined,
  boundary: 'table',
  observe: [],
  strategy: 'auto',
  zIndex: 'auto',
  activeClass: 'fixed',
});

/**
 * @description 构建一个可直接传给 StickyController / StickyRenderer 方法的最小 StickyState。
 * @param {Partial<StickyState>} overrides 需要覆盖的字段。
 * @returns {StickyState} 测试用吸顶状态。
 */
export function createStickyState(overrides: Partial<StickyState> = {}): StickyState {
  const tableElements = createTableElements();
  const scrollContext: ScrollContext = { element: document.body, isWindow: false };
  const placeholderElement = document.createElement('div');

  const state: StickyState = {
    ...tableElements,
    scrollContext,
    boundaryElement: tableElements.tableElement,
    options: defaultOptions(),
    styles: defaultStyleSnapshot(),
    phase: 'inactive',
    addedFixedClass: false,
    appliedActiveClass: 'fixed',
    headerOffsetWithinTable: 0,
    cachedZIndex: null,
    appliedZIndex: null,
    placeholderElement,
    rafId: null,
    watchedElementObservers: [],
    cleanups: [],
    disposed: false,
  };

  return Object.assign(state, overrides);
}
