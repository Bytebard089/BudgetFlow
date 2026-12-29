import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const AccountForm = ({ title, note, action, busyLabel, onSubmit, children, other }) => {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  // The free server sleeps when unused, and the first request waits while it starts.
  useEffect(() => {
    if (!busy) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [busy]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-[420px]">
      <h1 className="text-[clamp(36px,4vw,54px)] font-extrabold leading-none tracking-tight">{title}</h1>
      {note && <p className="mt-3 text-lg">{note}</p>}
      <form onSubmit={submit} className="mt-6 grid gap-4">
        {children}
        <p role="alert" className="font-semibold text-cloth empty:hidden">{error}</p>
        <button className="open-button justify-self-start" aria-disabled={busy}>{busy ? busyLabel : action}</button>
        <p role="status" className="empty:hidden">{slow ? 'The server was asleep and is starting. This can take a minute.' : ''}</p>
      </form>
      <p className="mt-6">{other.text} <Link to={other.to} className="font-semibold text-cloth underline underline-offset-4">{other.label}</Link></p>
    </div>
  );
};

export default AccountForm;
