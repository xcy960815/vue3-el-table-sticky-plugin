/**
 * @description 判断传入值是否为 HTMLElement。
 * @param {unknown} value 需要判断的值。
 * @returns {value is HTMLElement} 当值为 HTMLElement 时返回 true。
 */
export function isHTMLElement(value: unknown): value is HTMLElement {
  return value instanceof HTMLElement;
}
