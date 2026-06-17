import { useState } from 'react';
import React from 'react';
import { CreateClientData } from '../api/clients';
import { useAuth } from '../auth/authcontext';
import ClientsTable from '../components/ClientsTable';
import CreateClientForm from '../components/CreateClientForm';

interface ClientOption {
    _id: string;
    company_name: string;
  }

export default function Clients() {
  const [ form, setForm ] = useState<ClientOption>({
    _id: "",
    company_name: '',
    });
  const [ actions, setActions ] = useState("create");
  const { user } = useAuth();
  const [ showCreateForm, setShowCreateForm ] = useState(false);

  return (
    <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
            <h2 className="text-3xl font-bold mb-2">
            Clients
            </h2>
            <p className="text-lg opacity-90">
            Manage and track all clients
            </p>
        </div>

        {/* Create Client Form */}
        {showCreateForm && (
            <div className="mb-8">
                <CreateClientForm 
                    onSuccess={() => setShowCreateForm(false)}
                    onCancel={() => setShowCreateForm(false)}
                    action={actions}
                    data={form}
                />
            </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-6">
            <div className='flex flex-row items-center justify-between mb-6'>
                <h3 className="text-xl font-bold text-gray-900">Clients Data</h3>
                <button
                    onClick={() => {
                        setShowCreateForm(true);
                        setActions("create");
                    }}
                    disabled={showCreateForm}
                    className={`flex items-center gap-2 px-4 py-2 font-medium rounded-lg shadow-lg transform transition-all duration-200
                        ${
                          showCreateForm
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white hover:shadow-xl hover:-translate-y-0.5"
                        }`}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                Add Client
                </button>
            </div>
            <ClientsTable setForm={setForm} showCreateForm={showCreateForm} setShowCreateForm={setShowCreateForm} setAction={setActions}/>
        </div>

        {/* Create Client Form */}
        {showCreateForm && (
            <div className="mb-8">

            </div>
        )}
    </div>
  );
}