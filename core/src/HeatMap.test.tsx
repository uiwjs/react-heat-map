import { render } from '@testing-library/react';
import HeatMap from './';
import SVG from './SVG';
import Legend, { LegendProps } from './Legend';
import { LabelsMonth, LablesMonthProps } from './LabelsMonth';
import { LabelsWeek, LablesWeekProps } from './LabelsWeek';
import { Day } from './Day';

beforeAll(() => {
  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, value: 300 });
});

const startDate = new Date(2016, 0, 1);
const value = [
  { date: '2016/01/11', count: 2 },
  { date: '2016/01/12', count: 20 },
  { date: '2016/01/13', count: 0 },
];

it('applies className, prefixCls, and value colors', () => {
  const { container } = render(<HeatMap className="demo" prefixCls="custom-map" startDate={startDate} value={value} />);
  const svg = container.querySelector('svg')!;
  expect(svg.getAttribute('class')).toBe('demo custom-map');
  expect(container.querySelector('[data-date="2016/1/11"]')!.getAttribute('fill')).not.toBe('var(--rhm-rect, #EBEDF0)');
});

it('uses object panelColors and a custom rectRender', () => {
  const { container } = render(
    <HeatMap
      startDate={startDate}
      value={value}
      panelColors={{ 0: '#eee', 10: '#0a0' }}
      rectRender={(props, data) => <rect {...props} data-count={data.count || 0} />}
    />,
  );
  expect(container.querySelector('[data-date="2016/1/12"]')!.getAttribute('data-count')).toBe('20');
  expect(container.querySelector('[data-date="2016/1/11"]')!.getAttribute('fill')).toBe('#0a0');
});

it('uses decimal numbers in panelColors', () => {
  const { container } = render(
    <HeatMap
      startDate={startDate}
      value={[
        { date: '2016/01/11', count: 1 },
        { date: '2016/01/12', count: 2.5 },
        { date: '2016/01/13', count: 9 },
      ]}
      panelColors={{ 0: '#eee', 1.5: '#6c6', 4.5: '#0a0' }}
    />,
  );
  const fills = [11, 12, 13].map((day) => container.querySelector(`[data-date="2016/1/${day}"]`)!.getAttribute('fill'));
  expect(fills).toEqual(['#6c6', '#0a0', '#0a0']);
});

it('hides week labels, month labels, and the legend when asked', () => {
  const { container } = render(
    <HeatMap startDate={startDate} weekLabels={false} monthLabels={false} legendCellSize={0} />,
  );
  expect(container.querySelectorAll('.w-heatmap-week')).toHaveLength(0);
  expect(container.querySelectorAll('text[data-size]')).toHaveLength(0);
  expect(container.querySelectorAll('svg > rect')).toHaveLength(0);
});

it('skips empty week labels and days after endDate', () => {
  const { container } = render(
    <HeatMap
      startDate={startDate}
      endDate={new Date(2016, 0, 10)}
      weekLabels={['', 'Mon', '', 'Wed', '', 'Fri', '']}
    />,
  );
  expect(container.querySelectorAll('.w-heatmap-week')).toHaveLength(3);
  expect(container.querySelector('[data-date="2016/1/10"]')).not.toBeNull();
  expect(container.querySelector('[data-date="2016/1/11"]')).toBeNull();
});

it('falls back to today when startDate is invalid', () => {
  const { container } = render(<HeatMap startDate={new Date('invalid')} />);
  expect(container.querySelector('[data-row="0"]')).not.toBeNull();
});

it('renders no day cells when the svg has no usable width', () => {
  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, value: 28 });
  const exactPad = render(<HeatMap startDate={startDate} />);
  expect(exactPad.container.querySelectorAll('[data-date]')).toHaveLength(0);

  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, value: 33 });
  const tooNarrow = render(<HeatMap startDate={startDate} />);
  expect(tooNarrow.container.querySelectorAll('[data-date]')).toHaveLength(0);
  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, value: 300 });
});

it('covers legend defaults and empty panelColors', () => {
  const empty = render(
    <svg>
      <Legend panelColors={undefined} legendCellSize={0} leftPad={0} rectY={15} topPad={0} space={2} rectSize={11} />
    </svg>,
  );
  expect(empty.container.querySelectorAll('rect')).toHaveLength(0);

  const fallback = render(
    <svg>
      <Legend
        panelColors={{ 0: '#eee', 4: '#0a0' }}
        legendCellSize={0}
        rectSize={15}
        leftPad={0}
        rectY={15}
        topPad={0}
        space={2}
      />
    </svg>,
  );
  expect(fallback.container.querySelector('rect')!.getAttribute('width')).toBe('15');
});

it('labels the month of the first column when it starts there', () => {
  const labels = (start: Date) => {
    const { container } = render(<HeatMap startDate={start} />);
    return Array.from(container.querySelectorAll('text[data-size]')).map((elm) => [
      elm.textContent,
      Number(elm.getAttribute('dx')) / 13,
    ]);
  };
  // 2023/1/1 is a Sunday, the week of 2016/1/1 starts in December
  expect(labels(new Date(2023, 0, 1)).slice(0, 2)).toEqual([
    ['Jan', 0],
    ['Feb', 5],
  ]);
  expect(labels(new Date(2016, 0, 1)).slice(0, 2)).toEqual([
    ['Jan', 1],
    ['Feb', 6],
  ]);
});

it('covers month and week label defaults', () => {
  const month = render(
    <svg>
      <LabelsMonth monthLabels={false} colNum={4} startDate={startDate} rectSize={11} space={2} leftPad={28} />
    </svg>,
  );
  expect(month.container.querySelectorAll('text')).toHaveLength(0);

  const withEnd = render(
    <svg>
      <LabelsMonth
        monthLabels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
        colNum={8}
        startDate={new Date(2015, 11, 27)}
        endDate={new Date(2016, 0, 10)}
        rectSize={11}
        space={2}
        leftPad={28}
      />
    </svg>,
  );
  expect(withEnd.container.textContent).toContain('Jan');
  expect(withEnd.container.textContent).not.toContain('Feb');

  const week = render(
    <svg>
      <LabelsWeek weekLabels={false} rectSize={11} space={2} topPad={20} />
    </svg>,
  );
  expect(week.container.querySelectorAll('text')).toHaveLength(0);
});

it('covers Day defaults and empty panelColors', () => {
  const emptyColors = render(
    <svg>
      <Day initStartDate={new Date(2016, 0, 3)} gridNum={1} panelColors={{}} />
    </svg>,
  );
  expect(emptyColors.container.querySelectorAll('rect')).toHaveLength(7);

  const defaults = render(
    <svg>
      <Day initStartDate={new Date(2016, 0, 3)} />
    </svg>,
  );
  expect(defaults.container.querySelectorAll('rect')).toHaveLength(0);
});

it('covers component default props', () => {
  const svg = render(<SVG />);
  expect(svg.container.querySelector('svg')).not.toBeNull();

  const legend = render(
    <svg>
      <Legend {...({ panelColors: { 0: '#eee' } } as unknown as LegendProps)} />
    </svg>,
  );
  expect(legend.container.querySelector('rect')).not.toBeNull();

  const month = render(
    <svg>
      <LabelsMonth {...({ startDate } as LablesMonthProps)} />
    </svg>,
  );
  expect(month.container.querySelectorAll('text')).toHaveLength(0);

  const week = render(
    <svg>
      <LabelsWeek {...({} as LablesWeekProps)} />
    </svg>,
  );
  expect(week.container.querySelectorAll('text')).toHaveLength(0);
});
