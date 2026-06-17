// pages/UploadProxiesPage.tsx
import { useState } from 'react';
import { uploadProxyFile } from '../api/proxies';

export default function UploadProxiesPage() {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.type === 'text/plain' || selectedFile.name.endsWith('.txt')) {
                setFile(selectedFile);
                setError(null);
            } else {
                setError('Please select a valid text file (.txt)');
                setFile(null);
            }
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);
        setUploadResult(null);

        try {
            const response = await uploadProxyFile(file);
            setUploadResult(response.data);
            setFile(null);
            // Reset file input
            const fileInput = document.getElementById('proxy-file-input') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to upload file');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
                <h1 className="text-3xl font-bold mb-2">Upload Proxies</h1>
                <p className="text-lg opacity-90">Upload your proxy list from a text file</p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">File Upload</h2>
                    <p className="text-gray-600 mb-6">
                        Select a text file containing proxies. Each proxy should be on a new line in the format: IP:PORT
                    </p>

                    <div className="space-y-6">
                        <div>
                            <label htmlFor="proxy-file-input" className="block text-sm font-medium text-gray-700 mb-2">
                                Choose Text File
                            </label>
                            <input
                                id="proxy-file-input"
                                type="file"
                                accept=".txt,text/plain"
                                onChange={handleFileChange}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 file:cursor-pointer"
                            />
                        </div>

                        {file && (
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-purple-900">{file.name}</p>                    <p className="text-sm text-purple-700">
                                            Size: {(file.size / 1024).toFixed(2)} KB
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setFile(null)}
                                        className="text-purple-600 hover:text-purple-800"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-red-700">{error}</p>
                                </div>
                            </div>
                        )}

                        {uploadResult && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div className="flex items-center mb-3">
                                    <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-green-700 font-medium">{uploadResult.message}</p>
                                </div>
                                <div className="ml-7 space-y-1">
                                    <p className="text-sm text-green-700">
                                        Proxy Set: <span className="font-medium">{uploadResult.data.proxy_set}</span>
                                    </p>
                                    <p className="text-sm text-green-700">
                                        Total Proxies: <span className="font-medium">{uploadResult.data.proxies_count}</span>
                                    </p>
                                    <p className="text-sm text-green-700">
                                        Expires: <span className="font-medium">
                                            {new Date(uploadResult.data.expire_date).toLocaleString()}
                                        </span>
                                    </p>
                                    {uploadResult.data.sample_proxies && uploadResult.data.sample_proxies.length > 0 && (
                                        <div className="mt-2">
                                            <p className="text-sm text-green-700 mb-1">Sample proxies:</p>
                                            <div className="bg-white rounded p-2 text-xs font-mono">
                                                {uploadResult.data.sample_proxies.map((proxy: string, index: number) => (
                                                    <div key={index} className="text-gray-600">{proxy}</div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <button
                            onClick={handleUpload}
                            disabled={!file || loading}
                            className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${file && !loading
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                }`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Uploading...
                                </span>
                            ) : (
                                'Upload Proxies'
                            )}
                        </button>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3">File Format Guidelines</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start">
                            <svg className="w-5 h-5 text-purple-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            One proxy per line
                        </li>
                        <li className="flex items-start">
                            <svg className="w-5 h-5 text-purple-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Format: IP:PORT (e.g., 192.168.1.1:8080)
                        </li>
                        <li className="flex items-start">
                            <svg className="w-5 h-5 text-purple-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Text files only (.txt)
                        </li>
                        <li className="flex items-start">
                            <svg className="w-5 h-5 text-purple-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Maximum file size: 10MB
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}