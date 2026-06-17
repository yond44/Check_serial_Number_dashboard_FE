// components/DeleteModal.tsx - Update the component to accept itemType prop
interface DeleteModalProps {
    isOpen: boolean;
    ticketId: string;
    ticketNumber: string;
    onConfirm: (id: string) => void;
    onCancel: () => void;
    itemType?: string; // Add this prop
}

export default function DeleteModal({
    isOpen,
    ticketId,
    ticketNumber,
    onConfirm,
    onCancel,
    itemType = 'ticket' // Default to 'ticket'
}: DeleteModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Delete {itemType}</h3>
                        <p className="text-gray-500">This action cannot be undone</p>
                    </div>
                </div>

                <p className="text-gray-700 mb-6">
                    Are you sure you want to delete {itemType} <span className="font-semibold">{ticketNumber}</span>?
                    This will permanently remove it from your system.
                </p>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(ticketId)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                        Delete {itemType}
                    </button>
                </div>
            </div>
        </div>
    );
}