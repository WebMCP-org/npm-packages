import { describe, expect, it } from 'vitest';

import { MarkdownFormatter } from './markdown-formatter';
import type { ExtractedElement, SmartDOMResult } from './types';

function button(id: string): ExtractedElement {
  return {
    tag: 'BUTTON',
    text: id,
    selector: { css: `#${id}`, xpath: `//*[@id="${id}"]` },
    attributes: {},
    context: { parentChain: [] },
    interaction: { click: true },
  };
}

const result: SmartDOMResult = {
  mode: 'interactive',
  timestamp: 0,
  page: {
    url: 'https://example.com/',
    title: 'Example',
    hasErrors: false,
    isLoading: false,
    hasModals: false,
  },
  landmarks: {
    navigation: [],
    main: [],
    forms: [],
    headers: [],
    footers: [],
    articles: [],
    sections: [],
  },
  interactive: {
    buttons: [button('save'), button('cancel')],
    links: [],
    inputs: [],
    forms: [],
    clickable: [],
  },
};

describe('MarkdownFormatter.region', () => {
  it('treats a null maxElements from JSON callers as no limit', () => {
    const markdown = MarkdownFormatter.region(result, JSON.parse('{"maxElements":null}'));

    expect(markdown).toContain('`#save`');
    expect(markdown).toContain('`#cancel`');
  });

  it('limits interactive elements to maxElements', () => {
    const markdown = MarkdownFormatter.region(result, { maxElements: 1 });

    expect(markdown).toContain('`#save`');
    expect(markdown).not.toContain('`#cancel`');
  });
});

describe('MarkdownFormatter truncation', () => {
  it.each<[string, number, string]>([
    ['ab😀😀😀cd😀😀ef', 3, 'ab…'],
    ['ab😀x', 4, 'ab😀…'],
    ['ab😀', 4, 'ab😀'],
    ['abcdef', 3, 'abc…'],
    ['abcdef', -1, 'abcde…'],
    ['ab😀x', -2, 'ab…'],
    ['abcdef', 0, 'abcdef'],
    ['ab😀x', 1_000_000, 'ab😀x'],
    [`${'a'.repeat(33)} ${'b'.repeat(20)}`, 40, `${'a'.repeat(33)}…`],
    [`${'a'.repeat(6)}😀${'x'.repeat(7)} searchmore`, 12, 'aaaaaa … xxxxx search…'],
    [`${'a'.repeat(13)}😀bbbb nextTAIL`, 12, 'aaaaaaa … bbbb nextTA…'],
    [`${'a'.repeat(20)}nextX😀zz`, 12, 'aaaaaaa … aaaaaanextX…'],
    [`${'a'.repeat(20)}nextXrest`, 12, 'aaaaaaa … aaaaaanextXr…'],
  ])('keeps whole code points for %s with limit %i', (text, maxTextLength, expected) => {
    const markdown = MarkdownFormatter.region(
      {
        ...result,
        interactive: { ...result.interactive, buttons: [{ ...button('sample'), text }] },
      },
      { maxTextLength }
    );

    expect(markdown).toContain(`- BUTTON: ${expected} → \`#sample\` (click)`);
  });
});
