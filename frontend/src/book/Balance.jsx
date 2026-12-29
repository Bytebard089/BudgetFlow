import React, { useEffect, useRef, useState } from 'react';
import { monthName, rupees } from '../utils/format';
import { still } from './still';

const Balance = ({ value, month, className }) => {
  const [shown, setShown] = useState(value);
  const last = useRef(value);

  useEffect(() => {
    if (still()) {
      last.current = value;
      return setShown(value);
    }
    const from = last.current;
    const start = performance.now();
    let frame = requestAnimationFrame(function count(now) {
      const part = Math.min(1, (now - start) / 500);
      last.current = part < 1 ? Math.round(from + (value - from) * part) : value;
      setShown(last.current);
      if (part < 1) frame = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const words = `${value < 0 ? 'overspent' : 'left'} in ${monthName(month)}`;
  return (
    <div className={`balance ${className}`}>
      <p className="sr-only" role="status">{`${rupees(Math.abs(value))} ${words}`}</p>
      <span aria-hidden="true">{words}</span>
      <b key={value} aria-hidden="true">{rupees(Math.abs(shown))}</b>
    </div>
  );
};

export default Balance;
