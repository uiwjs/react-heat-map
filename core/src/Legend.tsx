import React, { Fragment, useMemo } from 'react';
import { Rect, RectProps } from './Rect';
import { SVGProps } from './SVG';
import { numberSort } from './utils';

export interface LegendProps extends RectProps {
  panelColors: SVGProps['panelColors'];
  rectSize: SVGProps['rectSize'];
  leftPad: number;
  rectY: number;
  legendCellSize: number;
  legendRender?: (props: RectProps) => React.ReactElement;
  topPad: number;
  space: number;
}
export default function Legend({
  panelColors,
  leftPad = 0,
  topPad = 0,
  rectY = 15,
  space = 0,
  rectSize = 0,
  legendCellSize = 0,
  legendRender,
  ...props
}: LegendProps) {
  let size = legendCellSize || rectSize;
  return useMemo(
    () => (
      <Fragment>
        {numberSort(Object.keys(panelColors || {}).map(Number)).map((num, key) => {
          const rectProps = {
            ...props,
            x: (size + 1) * key + leftPad,
            y: rectY,
            // y: topPad + rectSize * 8 + 6,
            fill: panelColors![num],
            width: size,
            height: size,
          };
          if (legendRender) return <Fragment key={key}>{legendRender(rectProps)}</Fragment>;
          return <Rect {...rectProps} key={key} />;
        })}
      </Fragment>
    ),
    [panelColors, props, size, rectY, leftPad, rectSize, legendRender],
  );
}
