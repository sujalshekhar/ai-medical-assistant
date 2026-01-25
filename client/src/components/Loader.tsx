import React from 'react';
import './Loader.scss';

type LoaderProps = {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  centered?: boolean;
};

const Loader: React.FC<LoaderProps> = ({ message = 'Loading…', size = 'md', centered = true }) => {
  return (
    <div className={`loader ${centered ? 'loader--centered' : ''}`} role="status" aria-live="polite">
      <div className={`loader__spinner loader__spinner--${size}`} />
      {message && <div className="loader__message">{message}</div>}
    </div>
  );
};

export default Loader;
