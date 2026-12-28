import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div className={`toast ${isError ? 'error' : ''}`} role="status">
      {isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} color="#34d399" />}
      <span>{toast.message}</span>
    </div>
  );
}
