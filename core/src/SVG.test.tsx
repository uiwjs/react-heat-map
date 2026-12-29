import { render } from '@testing-library/react';
import HeatMap, { SVGProps } from './';

beforeAll(() => {
  // jsdom has no layout, and the number of columns comes from the width.
  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, value: 300 });
});

const monthLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const heatMap = (props: SVGProps) => <HeatMap startDate={new Date(2016, 0, 1)} monthLabels={monthLabels} {...props} />;

function getLayout(container: HTMLElement) {
  const numberOf = (elm: Element | null, name: string) => Number(elm!.getAttribute(name));
  const top = Number(
    container
      .querySelector('g')!
      .getAttribute('transform')!
      .match(/, (\d+)\)/)![1],
  );
  const lastRect = container.querySelector('[data-row="6"]');
  return {
    top,
    gridBottom: top + numberOf(lastRect, 'y') + numberOf(lastRect, 'height'),
    month: numberOf(container.querySelector('text[data-size]'), 'y'),
    legend: numberOf(container.querySelector('svg > rect'), 'y'),
  };
}

it('keeps the default layout', () => {
  const top = render(heatMap({}));
  expect(getLayout(top.container)).toEqual({ top: 20, gridBottom: 109, month: 15, legend: 114 });
  const bottom = render(heatMap({ monthPlacement: 'bottom' }));
  expect(getLayout(bottom.container)).toEqual({ top: 5, gridBottom: 94, month: 107, legend: 112 });
});

it.each([
  { rectSize: 20, space: 2 },
  { rectSize: 11, space: 5 },
  { rectSize: 20, space: 5 },
])('places labels and legend below the grid with %p', (size) => {
  const top = getLayout(render(heatMap(size)).container);
  expect(top.legend).toBeGreaterThan(top.gridBottom);
  const bottom = getLayout(render(heatMap({ ...size, monthPlacement: 'bottom' })).container);
  // The labels are 10px high and `y` is their baseline.
  expect(bottom.month - 10).toBeGreaterThan(bottom.gridBottom);
  expect(bottom.legend).toBeGreaterThan(bottom.month);
});

it('moves the grid when monthPlacement changes', () => {
  const { container, rerender } = render(heatMap({}));
  rerender(heatMap({ monthPlacement: 'bottom' }));
  expect(getLayout(container)).toEqual({ top: 5, gridBottom: 94, month: 107, legend: 112 });
});
