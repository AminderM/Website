import React from 'react';
import { render } from '@testing-library/react';
import SafeText, { safeHref } from '../SafeText';

test('HTML and scripts in an answer are shown as text, never run', () => {
  (window as any).__pwned = false;
  const nasty = '<img src=x onerror="window.__pwned=true"><script>window.__pwned=true</script> **bold**';
  const { container } = render(<SafeText text={nasty} />);
  expect(container.querySelector('img')).toBeNull();
  expect(container.querySelector('script')).toBeNull();
  expect(container.textContent).toContain('<script>');
  expect(container.querySelector('strong')?.textContent).toBe('bold');
  expect((window as any).__pwned).toBe(false);
});

test('lists and paragraphs are formatted', () => {
  const { container } = render(<SafeText text={'Keep:\n\n- Distance\n- Fuel\n\n1. One\n2. Two'} />);
  expect(container.querySelectorAll('ul li')).toHaveLength(2);
  expect(container.querySelectorAll('ol li')).toHaveLength(2);
  expect(container.querySelectorAll('p')).toHaveLength(1);
});

test('only http(s) source links are clickable', () => {
  expect(safeHref('https://example.com/a')).toBe('https://example.com/a');
  expect(safeHref('javascript:alert(1)')).toBeNull();
  expect(safeHref('data:text/html,hi')).toBeNull();
  expect(safeHref(null)).toBeNull();
});
