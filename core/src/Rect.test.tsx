import { render } from '@testing-library/react';
import { Rect } from './Rect';

const value = { date: '2016/1/11', count: 2, column: 0, row: 1, index: 1 };

it('renders a rect and merges custom styles', () => {
  const { container } = render(
    <svg>
      <Rect width={11} height={11} style={{ opacity: 0.5 }} />
    </svg>,
  );
  const rect = container.querySelector('rect')!;
  expect(rect.getAttribute('width')).toBe('11');
  expect(rect.style.opacity).toBe('0.5');
  expect(rect.style.cursor).toBe('pointer');
});

it('uses the element returned by render', () => {
  const { container } = render(
    <svg>
      <Rect value={value} render={(props) => <rect {...props} data-custom="yes" />} />
    </svg>,
  );
  expect(container.querySelector('[data-custom="yes"]')).not.toBeNull();
});

it('falls back to a rect when render returns nothing', () => {
  const { container } = render(
    <svg>
      <Rect value={value} render={() => undefined} width={11} />
    </svg>,
  );
  expect(container.querySelector('rect')!.getAttribute('width')).toBe('11');
});
