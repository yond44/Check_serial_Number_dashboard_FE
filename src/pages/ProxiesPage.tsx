// pages/ProxiesPage.tsx
import { useState, useEffect } from 'react';
import { getProxySets, deleteProxySet, ProxySet } from '../api/proxies';
import ProxyCard from '../components/ProxyCard';
import ProxyModal from '../components/ProxyModal';
import DeleteModal from '../components/DeleteModal';

export default function ProxiesPage() {
    const [proxySets, setProxySets] = useState<ProxySet[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'Active' | 'Inactive'>('all');
    const [selectedProxy, setSelectedProxy] = useState<ProxySet | null>(null);
    const [showModal, setShowModal] = useState(false); // Add this state
    const [deleteModal, setDeleteModal] = useState<{
        isOpen: boolean;
        proxySet: string | null;
    }>({
        isOpen: false,
        proxySet: null,
    });
    const [summary, setSummary] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        total_proxies: 0,
    });

    const fetchProxySets = async () => {
        try {
            setLoading(true);
            const response = await getProxySets();
            setProxySets(response.data.data);
            setSummary(response.data.summary);
        } catch (error) {
            console.error('Failed to fetch proxy sets:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProxySets();
    }, []);

    const handleViewProxy = (proxy: ProxySet) => {
        console.log('Selected proxy:', proxy); // Add this line to debug
        setSelectedProxy(proxy);
        setShowModal(true);
    };
    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedProxy(null);
    };

    const handleDeleteProxy = (proxySet: string) => {
        setDeleteModal({
            isOpen: true,
            proxySet,
        });
    };

    const handleDeleteConfirm = async (proxySet: string) => {
        try {
            await deleteProxySet(proxySet);
            fetchProxySets();
            setDeleteModal({ isOpen: false, proxySet: null });
        } catch (error) {
            console.error('Failed to delete proxy set:', error);
        }
    };

    const handleDeleteCancel = () => {
        setDeleteModal({ isOpen: false, proxySet: null });
    };

    const filteredProxies = proxySets.filter(proxy =>
        filter === 'all' ? true : proxy.status === filter
    );

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
                <h2 className="text-3xl font-bold mb-2">Proxy Management</h2>
                <p className="text-lg opacity-90">Manage and monitor your proxy sets</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Sets</p>
                            <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Active</p>
                            <p className="text-2xl font-bold text-gray-900">{summary.active}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-red-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Inactive</p>
                            <p className="text-2xl font-bold text-gray-900">{summary.inactive}</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-purple-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Proxies</p>
                            <p className="text-2xl font-bold text-gray-900">{summary.total_proxies.toLocaleString()}</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'all'
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    All Sets
                </button>
                <button
                    onClick={() => setFilter('Active')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'Active'
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    Active
                </button>
                <button
                    onClick={() => setFilter('Inactive')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'Inactive'
                        ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    Inactive
                </button>
            </div>

            {/* Proxy Cards */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                </div>
            ) : filteredProxies.length === 0 ? (
                <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No proxy sets found</h3>
                    <p className="text-gray-500">
                        {filter === 'all' ? 'Upload your first proxy set to get started' : `No ${filter} proxy sets`}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProxies.map(proxy => (
                        <ProxyCard
                            key={proxy._id}
                            proxy={proxy}
                            onView={handleViewProxy}
                            onDelete={handleDeleteProxy}
                        />
                    ))}
                </div>
            )}

            {/* Proxy Modal - Fixed */}
            {showModal && (
                <ProxyModal
                    proxy={selectedProxy}
                    onClose={handleCloseModal}
                />
            )}

            {/* Delete Modal */}
            <DeleteModal
                isOpen={deleteModal.isOpen}
                ticketId={deleteModal.proxySet || ''}
                ticketNumber={deleteModal.proxySet || ''}
                onConfirm={() => handleDeleteConfirm(deleteModal.proxySet!)}
                onCancel={handleDeleteCancel}
                itemType="proxy set"
            />
        </div>
    );
}