// components/CreateClientForm.tsx
import { useState } from 'react';
import { createClient, CreateClientData, updateClient } from '../api/clients';
import React from 'react';

interface CreateClientFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  action?: string;
  data: { _id: string, company_name: string};
}

export default function CreateClientForm({ onSuccess, onCancel, action, data }: CreateClientFormProps) {
  const [form, setForm] = useState<CreateClientData>({
    company_name: action === "update" && data.company_name ? data.company_name : "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    setIsLoading(true);
    
    try {
      await createClient(form);
      setForm({ company_name: ''});
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create new client');
    } finally {
      setIsLoading(false);
    }
  };

  
  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    setIsLoading(true);
    
    try {
      await updateClient(data._id, form);
      setForm({ company_name: ''});
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update new client');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
        {action === "create" ? "Create New Client" : "Update Client"}
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={action === "create"? handleCreateSubmit : handleUpdateSubmit} className="space-y-4">
        <div className="flex flex-row">
          <div className='w-full'>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name
            </label>
            <input
              type="text"
              name="company_name"
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-200"
              placeholder="Enter company name"
              onChange={handleInputChange}
              value={form.company_name || ''}
              required
              min="1"
            />
          </div>
        </div>
        {action === "create" ? 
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
                    'Create Client'
                )}
                </button>
                {onCancel && (
                <button
                    type="button"
                    onClick={()=> {
                        onCancel();
                        setForm({ company_name: ''});
                    }}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200"
                >
                    Cancel
                </button>
                )}
            </div> 
            :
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
                        Updating...
                    </span>
                    ) : (
                    'Update Client'
                    )}
                </button>
                {onCancel && (
                    <button
                    type="button"
                    onClick={() => {
                        onCancel();
                        setForm({ company_name: ''});
                    }}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200"
                    >
                    Cancel
                    </button>
                )}
            </div>
        }
      </form>
    </div>
  );
}