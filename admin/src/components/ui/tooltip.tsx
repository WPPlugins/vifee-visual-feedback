import type { ReactElement } from 'react';

const { cloneElement } = window.wp.element;

let tooltipSequence = 0;

interface TooltipProps {
  label: string;
  children: ReactElement;
}

/**
 * CSS-only tooltip: the label bubble is shown on the anchor's :hover and
 * :focus-within, positioned above the trigger. The trigger element itself
 * gets aria-describedby wired to the bubble id (role="tooltip"), so assistive
 * tech reads the hint when the control receives focus.
 */
export function Tooltip({ label, children }: TooltipProps): JSX.Element {
  const tooltipId = `vifee-tooltip-${++tooltipSequence}`;
  return (
    <span className="vifee-tooltip-anchor">
      {cloneElement(children, { 'aria-describedby': tooltipId }) as ReactElement}
      <span id={tooltipId} role="tooltip" className="vifee-tooltip">
        {label}
      </span>
    </span>
  );
}
