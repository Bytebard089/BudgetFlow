import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="text-balance text-[clamp(44px,5.4vw,80px)] font-extrabold leading-[.95] tracking-[-.035em]">Keep a khata of your money</h1>
      <p className="mb-7 mt-5 max-w-[32ch] text-xl">Write what comes in on the left and what goes out on the right. The book does the adding.</p>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <Link to={user ? '/dashboard' : '/register'} className="open-button">{user ? 'Open the khata' : 'Start a khata'}</Link>
        {!user && <Link to="/login" className="py-2 text-lg font-semibold underline underline-offset-4 hover:text-cloth">Sign in</Link>}
      </div>
    </div>
  );
};

export default Home;
