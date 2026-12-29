import { render } from '@testing-library/react';
import HeatMap from './';

it('does not pass a key in the props of legendRender', () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  const { container } = render(<HeatMap legendRender={(props) => <rect {...props} data-legend rx={2} />} />);
  expect(container.querySelectorAll('[data-legend]').length).toBeGreaterThan(0);
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});
