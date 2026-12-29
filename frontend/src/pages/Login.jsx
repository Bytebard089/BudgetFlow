import React from 'react';
import AccountForm from '../components/AccountForm';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login, ended } = useAuth();
  return (
    <AccountForm
      title="Open your khata"
      note={ended ? 'You were signed out because it has been a while. Sign in again to carry on.' : ''}
      action="Sign in"
      busyLabel="Signing in…"
      onSubmit={({ email, password }) => login(email, password)}
      other={{ text: 'No khata yet?', to: '/register', label: 'Start one' }}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
    </AccountForm>
  );
};

export default Login;
