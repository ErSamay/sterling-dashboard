import { XCircle } from 'lucide-react';

export const ErrorNotification = ({ errorMessage }) => {
  if (!errorMessage) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center max-w-sm">
        <XCircle size={20} className="mr-2 flex-shrink-0" />
        <span className="font-medium text-sm">{errorMessage}</span>
      </div>
    </div>
  );
};