import { convertPanelColors } from './utils';

it('keeps every color when there is no count yet', () => {
  expect(convertPanelColors(['white', 'lime', 'green'], 0)).toEqual({ 0: 'white', 1: 'lime', 2: 'green' });
});

it('spreads the colors over the highest count', () => {
  expect(convertPanelColors(['white', 'lime', 'green'], 20)).toEqual({ 0: 'white', 10: 'lime', 20: 'green' });
});
