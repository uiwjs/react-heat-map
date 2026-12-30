import { render } from '@testing-library/react';
import HeatMap from './';

it('does not pass a key in the props of legendRender', () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  const { container } = render(<HeatMap legendRender={(props) => <rect {...props} data-legend rx={2} />} />);
  expect(container.querySelectorAll('[data-legend]').length).toBeGreaterThan(0);
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});

it('shows the colors from the lowest to the highest number', () => {
  const fills = (panelColors: Record<number, string>) => {
    const { container } = render(<HeatMap panelColors={panelColors} />);
    return Array.from(container.querySelectorAll('svg > rect')).map((rect) => rect.getAttribute('fill'));
  };
  expect(fills({ [-5]: 'red', 0: 'white', 5: 'green' })).toEqual(['red', 'white', 'green']);
  expect(fills({ 0: 'white', 0.5: 'lime', 1: 'green' })).toEqual(['white', 'lime', 'green']);
});
