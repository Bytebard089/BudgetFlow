import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ClosedBook from './book/ClosedBook';
import Ledger from './book/Ledger';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

const App = () => (
  <AuthProvider>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<ClosedBook />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        {/* One ledger for every route below, so moving between them can turn a page. */}
        <Route element={<PrivateRoute><Ledger /></PrivateRoute>}>
          <Route path="/dashboard" element={null} />
          <Route path="/transactions" element={null} />
          <Route path="/forecast" element={null} />
          <Route path="/edit-entry/:id" element={null} />
        </Route>
        <Route path="/new-entry" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
