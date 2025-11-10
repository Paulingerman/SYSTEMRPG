
import React from 'react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = "Gerando..." }) => (
  <div className="flex flex-col items-center justify-center space-y-2">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
    <p className="text-purple-300">{message}</p>
  </div>
);

export default LoadingSpinner;
