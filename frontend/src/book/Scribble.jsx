import React from 'react';
import { rupees } from '../utils/format';

const pen = (share) => {
  const width = Math.max(10, share * 300);
  let path = 'M2 20';
  for (let x = 2, i = 0; x < width; x += 6, i++) path += `L${x + 4} ${i % 2 ? 21 + (i % 3) : 4 + ((i * 7) % 4)}`;
  return path;
};

const Scribble = ({ label, value, most }) => (
  <li className="scribble">
    <span>{label}</span>
    <svg viewBox="0 0 305 26" preserveAspectRatio="none" aria-hidden="true">
      {value > 0 && <path d={pen(value / most)} fill="none" stroke="#1b2a6b" strokeWidth="2.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
    </svg>
    <b>{rupees(value)}</b>
  </li>
);

export default Scribble;
