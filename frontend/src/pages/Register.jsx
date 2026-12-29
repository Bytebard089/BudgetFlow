import React from 'react';
import AccountForm from '../components/AccountForm';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();

  const submit = ({ name, email, password, confirm }) => {
    if (password.length < 6) throw new Error('Use at least 6 characters for the password.');
    if (password !== confirm) throw new Error('The two passwords are different.');
    return register(name.trim(), email, password);
  };

  return (
    <AccountForm
      title="Start a khata"
      action="Start my khata"
      busyLabel="Starting…"
      onSubmit={async (values) => submit(values)}
      other={{ text: 'Already have one?', to: '/login', label: 'Sign in' }}
    >
      <Field label="Name" name="name" autoComplete="name" maxLength={60} />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Password (6 characters or more)" name="password" type="password" autoComplete="new-password" />
      <Field label="Same password again" name="confirm" type="password" autoComplete="new-password" />
    </AccountForm>
  );
};

export default Register;
