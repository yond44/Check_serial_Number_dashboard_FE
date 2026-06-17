// components/CreateTicketForm.tsx
import { useState, useEffect } from 'react';
import { createTicket, CreateTicketData } from '../api/tickets';
import { getAllClients, Client } from '../api/clients';
import DropDown from './DropDown';
import React from 'react';

interface CreateTicketFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface Option {
  label: string;
  value: string;
}

export default function CreateTicketForm({ onSuccess, onCancel }: CreateTicketFormProps) {
  const [options, setOptions] = useState<Option[]>([]);
  const [selectedClient, setSelectedClient] = useState<Option>();
  const [form, setForm] = useState<CreateTicketData>({
    data_count: 0,
    company_code: '' // Add this
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'company_code') {
      setForm({ ...form, [name]: value.toUpperCase() }); // Convert to uppercase
    } else {
      setForm({ ...form, [name]: parseInt(value) || 0 });
    }
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedClient) {
      alert('Please select a company code.');
      return;
    }

    const dataToSend = {
      data_count: form.data_count,
      company_code: selectedClient.value,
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
      await createTicket(dataToSend);
      setForm({ data_count: 0, company_code: '' });
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      const response = await getAllClients("1");
      const formattedOptions = response.data.map((client: Client) => ({
        label: `${client.company_code} (${client.company_name})`,
        value: client.company_code, // or use company_code if needed
      }));
      setOptions(formattedOptions);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
        Create New Ticket
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ticket Number
            </label>
            <input
              type="number"
              name="ticket_number"
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
              placeholder="Enter ticket number"
              value={form.ticket_number || ''}
              onChange={handleChange}
              required
              min="1"
            />
          </div> */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Count
            </label>
            <input
              type="number"
              name="data_count"
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
              placeholder="Enter data count"
              value={form.data_count || ''}
              onChange={handleChange}
              required
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Code
            </label>
            <DropDown
              selectedValue={selectedClient}
              options={options}
              setValue={setSelectedClient}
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
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </span>
            ) : (
              'Create Ticket'
            )}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}