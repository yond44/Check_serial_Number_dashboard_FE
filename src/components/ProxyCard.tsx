// components/ProxyCard.tsx
import { ProxySet } from '../api/proxies';

interface ProxyCardProps {
    proxy: ProxySet;
    onView: (proxy: ProxySet) => void;
    onDelete: (proxySet: string) => void;
}

export default function ProxyCard({ proxy, onView, onDelete }: ProxyCardProps) {
    const getStatusColor = (status: string) => {
        return status === 'Active' ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100';
    };

    const getBorderColor = (status: string) => {
        return status === 'Active' ? 'border-l-green-500' : 'border-l-red-500';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div
            className={`bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border-l-4 ${getBorderColor(proxy.status || 'Inactive')} cursor-pointer`}
            onClick={() => onView(proxy)}
        >
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-gray-900">{proxy.proxy_set}</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(proxy.status || 'Inactive')}`}>
                    {proxy.status}
                </span>
            </div>

            <div className="space-y-3">
                <div>
                    <p className="text-sm text-gray-500">Created</p>
                    <p className="text-gray-900">{formatDate(proxy.date)}</p>
                </div>

                <div>
                    <p className="text-sm text-gray-500">Proxy Count</p>
                    <p className="text-2xl font-bold text-gray-900">{proxy.proxies_count}</p>
                </div>

                <div>
                    <p className="text-sm text-gray-500">Expires</p>
                    <p className="text-gray-900">{formatDate(proxy.expire_date)}</p>
                    {proxy.status === 'Active' && proxy.remaining_time && (
                        <p className="text-sm text-green-600 mt-1">{proxy.remaining_time} remaining</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
                <button
                    onClick={() => onDelete(proxy.proxy_set)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete proxy set"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </div>
        </div>
    );
}