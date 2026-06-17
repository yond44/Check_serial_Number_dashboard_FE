// components/DeleteModal.tsx
import React from 'react';
import { useState } from 'react';

interface DeleteModalProps {
  isOpen: boolean;
  ticketId: string;
  ticketNumber: string;
  onConfirm: (id: string) => Promise<void>;
  onCancel: () => void;
  itemType?: string; // Add this prop
}

export default function DeleteModal({
  isOpen,
  ticketId,
  ticketNumber,
  onConfirm,
  onCancel,
  itemType = 'ticket' // Default to 'ticket' for backward compatibility
}: DeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(ticketId);
    } finally {
      setIsDeleting(false);
    }
  };

  // Capitalize first letter of item type
  const capitalizedItemType = itemType.charAt(0).toUpperCase() + itemType.slice(1);

  // Format display name based on item type
  const getDisplayName = () => {
    switch (itemType) {
      case 'ticket':
        return `Ticket #${ticketNumber}`;
      case 'proxy set':
        return ticketNumber; // For proxy, ticketNumber will contain the proxy set name
      default:
        return `${itemType} ${ticketNumber}`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Delete {capitalizedItemType}</h3>
            <p className="text-gray-600">{getDisplayName()}</p>
          </div>
        </div>

        <p className="text-gray-700 mb-6">
          Are you sure you want to delete this {itemType}? This action cannot be undone.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Deleting...
              </span>
            ) : (
              `Delete ${capitalizedItemType}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}