import React from 'react';

const Cover = ({ name }) => (
  <>
    <svg viewBox="0 0 580 660" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="15 10" strokeLinecap="round">
        <path d="M34 34H546V626H34z" />
        <path d="M34 330L290 34L546 330L290 626z" />
        <path d="M34 180L160 34M420 34L546 180M34 480L160 626M420 626L546 480" />
      </g>
      <g className="thread">
        <path d="M546 330C575 400 545 470 560 560" fill="none" stroke="#ffc53d" strokeWidth="6" />
        <path d="M560 552l-13 48h25z" fill="#ffc53d" />
      </g>
    </svg>
    <span className="label">{name ? `${name.split(' ')[0]}’s khata` : 'My khata'}</span>
  </>
);

export default Cover;
