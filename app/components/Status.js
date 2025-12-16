'use client';

export function LoadingState({ text = 'Loading data…' }) {
  return <div className="loading">{text}</div>;
}

export function ErrorState({ message = 'Something went wrong.' }) {
  return <div className="error">{message}</div>;
}
