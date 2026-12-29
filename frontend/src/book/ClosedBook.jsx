import React, { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Cover from './Cover';

const TITLES = { '/': 'BudgetFlow: a khata for your money', '/login': 'Sign in | BudgetFlow', '/register': 'Start a khata | BudgetFlow' };

const ClosedBook = () => {
  const { user } = useAuth();
  const { pathname, state } = useLocation();

  useEffect(() => {
    document.title = TITLES[pathname] || TITLES['/'];
  }, [pathname]);

  if (user && pathname !== '/') return <Navigate to={state?.from || '/dashboard'} replace />;

  return (
    <div className="khata closed">
      <header className="top"><a href="/" className="brand">BudgetFlow</a></header>
      <main className="left-half">
        <Outlet />
      </main>
      {/* A shortcut for the mouse only: the button beside it does the same for everyone. */}
      {pathname === '/'
        ? <Link to={user ? '/dashboard' : '/register'} className="cover" aria-hidden="true" tabIndex={-1}><Cover name={user?.name} /></Link>
        : <div className="cover" aria-hidden="true"><Cover name={user?.name} /></div>}
    </div>
  );
};

export default ClosedBook;
