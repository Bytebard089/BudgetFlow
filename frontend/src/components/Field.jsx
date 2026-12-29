import React, { useId, useState } from 'react';

const Field = ({ label, type = 'text', ...input }) => {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === 'password';
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="font-semibold">{label}</label>
        {secret && (
          <button type="button" className="py-1 pl-4 font-semibold text-soft underline underline-offset-4 hover:text-cloth" aria-label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={() => setShown(!shown)}>
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      <input id={id} type={secret && shown ? 'text' : type} required className="mt-1 h-12 w-full bg-field px-3 text-[17px] text-ink" {...input} />
    </div>
  );
};

export default Field;
