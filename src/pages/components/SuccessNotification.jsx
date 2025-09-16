
import { CheckCircle } from 'lucide-react';

export const SuccessNotification = ({ successMessage }) => {
  if (!successMessage) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center">
        <CheckCircle size={20} className="mr-2" />
        <span className="font-medium">{successMessage}</span>
      </div>
    </div>
  );
};