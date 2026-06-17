// components/EditTicketModal.tsx
import { useState } from 'react';
import { updateTicket, Ticket } from '../api/tickets';
import React from 'react';

interface EditTicket {
  data_count: string;
  discount: string;
  current_dollar_price: string;
}

interface EditTicketModalProps {
  ticket: Ticket;
  onSuccess?: () => void;
  onCancel?: () => void;
}
export default function EditTicketModal({ ticket, onSuccess, onCancel }: EditTicketModalProps) {
  const [form, setForm] = useState<EditTicket>({
    data_count: ticket.data_count.toString(),
    discount: ticket.discount.toString(),
    current_dollar_price: ticket.current_dollar_price.toString(),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;

  // Optional: restrict to numbers between 0–100
  if (name === "discount") {
    if (value === "" || (Number(value) >= 0 && Number(value) <= 100)) {
      setForm({ ...form, [name]: value });
    }
  } else {
    setForm({ ...form, [name]: value });
  }
};


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const dataToSend = {
      data_count: parseInt(form.data_count),
      discount: parseInt(form.discount),
      current_dollar_price: parseInt(form.current_dollar_price),
    }
    
    // if (form.ticket_number <= 0 || form.data_count <= 0) {
    //   setError('Ticket number and data count must be greater than 0');
    //   return;
    // }

    // if (!form.company_code.trim()) {
    //   setError('Company code is required');
    //   return;
    // }
    
    setIsLoading(true);
    
    try {
      await updateTicket(ticket._id, dataToSend);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update ticket');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full">
        <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
          Edit Ticket #{ticket.ticket_number}
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-row w-full">
            <div className='w-full'>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data Count
              </label>
              <input
                type="number"
                name="data_count"
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
                value={form.data_count}
                onChange={handleChange}
                required
                min="1"
              />
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount
              </label>
              <input
                type="number"
                name="discount"
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
                value={form.discount}
                onChange={handleChange}
                required
                min="0"
                max="100"
              />
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Dollar Price
              </label>
              <input
                type="number"
                name="current_dollar_price"
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
                value={form.current_dollar_price}
                onChange={handleChange}
                required
                min="1"
              />
              {/* <input
                type="text"
                name="company_code"
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
                placeholder="e.g., EN20"
                value={form.company_code}
                onChange={handleChange}
                required
                maxLength={10}
              /> */}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              {isLoading ? 'Updating...' : 'Update Ticket'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}