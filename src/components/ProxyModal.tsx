// components/ProxyModal.tsx
import { ProxySet } from '../api/proxies';
import { useState } from 'react';

interface ProxyModalProps {
    proxy: ProxySet | null;
    onClose: () => void;
}

export default function ProxyModal({ proxy, onClose }: ProxyModalProps) {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    if (!proxy) return null;

    const copyToClipboard = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const copyAllProxies = () => {
        const allProxies = proxy.proxies.join('\n');
        navigator.clipboard.writeText(allProxies);
        setCopiedIndex(-1);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[80vh] flex flex-col">
                <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">{proxy.proxy_set}</h2>
                            <p className="text-gray-500 mt-1">Total proxies: {proxy.proxies_count}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-6 flex-1 overflow-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-gray-900">Proxy List</h3>
                        <button
                            onClick={copyAllProxies}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                            </svg>
                            {copiedIndex === -1 ? 'Copied!' : 'Copy All'}
                        </button>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-auto">
                        <div className="space-y-2">
                            {proxy.proxies && proxy.proxies.length > 0 ? (
                                proxy.proxies.map((proxyItem, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center p-2 bg-white rounded border border-gray-200 hover:border-purple-300 transition-colors"
                                    >
                                        <code className="text-sm text-gray-700 font-mono">{proxyItem}</code>
                                        <button
                                            onClick={() => copyToClipboard(proxyItem, index)}
                                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                                            title="Copy proxy"
                                        >
                                            {copiedIndex === index ? (
                                                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                </svg>
                                            ) : (
                                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 py-4">No proxies available</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}