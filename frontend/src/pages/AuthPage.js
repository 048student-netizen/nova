// Legacy file — superseded by LoginPage.jsx and SignupPage.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
export default function AuthPage() {
  return <Navigate to="/login" replace />;
}