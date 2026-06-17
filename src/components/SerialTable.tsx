import { useEffect, useState } from 'react';
import { fetchImei, deleteAllImei, downloadImei } from '../api/imei';
import React from 'react';

interface ImeiRow {
  serial_number: string;
  type: string;
  activation_status: string;
  purchase_date: string;
  warranty_title: string;
  coverage_start_date: string;
  coverage_end_date: string;
  coverage_expires: string;
  timestamp: string;
  ticket_number: string;
}

interface SerialTableProps {
  selectedTicket?: string;
  autoRefresh?: boolean;
  serialRefresh?: boolean;
}

type DownloadStatus = 'all' | 'active' | 'inactive';
type DownloadFormat = 'excel' | 'json';

export default function SerialTable({ 
  selectedTicket: propSelectedTicket, 
  autoRefresh: propAutoRefresh, 
  serialRefresh: propSerialRefresh, 
}: SerialTableProps) {
  const [rows, setRows] = useState<ImeiRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<DownloadFormat>('excel');
  const [hasEntered, setHasEntered] = useState(false);
  
  // Ticket filtering state
  const [internalSelectedTicket, setInternalSelectedTicket] = useState<string>('');
  
  // Use prop or internal state for selectedTicket
  const selectedTicket = propSelectedTicket || internalSelectedTicket;
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false
  });

  // Current ticket info from API response
  const [currentTicketInfo, setCurrentTicketInfo] = useState<{
    ticket_number: string;
    status: string;
  } | null>(null);

  const load = async (page: number = currentPage, limit: number = itemsPerPage, ticketNumber?: string) => {
    try {
      setLoading(true);
      const response = await fetchImei(page, limit, selectedTicket || "1");
      
      setRows(response.data.data);
      setPagination({
        totalPages: response.data.pagination.totalPages,
        totalItems: response.data.pagination.totalItems,
        hasNextPage: response.data.pagination.hasNextPage,
        hasPrevPage: response.data.pagination.hasPrevPage
      });

      // Set current ticket info if available
      if (response.data.ticket) {
        setCurrentTicketInfo(response.data.ticket);
      }
    } catch (error) {
      console.error('Failed to fetch IMEI data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.pathname === '/dashboard/tracker') {
      setRows([]);
      setHasEntered(true);
    } else {
      setHasEntered(false);
    }
  }, [location.pathname]);
  
  useEffect(() => {
    if (location.pathname !== '/dashboard/tracker') return;
    if (!hasEntered) return;
    if (selectedTicket && !propAutoRefresh) {
      load();
      return;
    }
  
    load();
  
    const interval = setInterval(() => {
      load();
    }, 5000);
  
    return () => clearInterval(interval);
  }, [
    location.pathname,
    currentPage,
    itemsPerPage,
    selectedTicket,
    propAutoRefresh,
    propSerialRefresh,
    hasEntered,
  ]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleItemsPerPageChange = (newLimit: number) => {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAllImei(selectedTicket);
      await load();
      setShowDeleteModal(false);
    } catch (error) {
      console.error('Failed to delete IMEI data:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const onDownload = async (fmt: DownloadFormat, status: DownloadStatus = 'all') => {
    const downloadKey = `${fmt}-${status}`;
    setIsDownloading(downloadKey);
    try {
      // Pass selected ticket to download function
      const res = await downloadImei(fmt, status, selectedTicket);
      
      let blobData;
      if (fmt === 'json') {
        blobData = JSON.stringify(res.data, null, 2);
      } else {
        blobData = res.data;
      }
      
      const url = URL.createObjectURL(new Blob([blobData]));
      const a = document.createElement('a');
      a.href = url;
      
      const statusSuffix = status !== 'all' ? `_${status}` : '';
      const ticketSuffix = selectedTicket ? `_${selectedTicket}` : '';
      a.download = `imei${ticketSuffix}${statusSuffix}_${new Date().toISOString().split('T')[0]}.${fmt === 'excel' ? 'xlsx' : 'json'}`;
      
      a.click();
      URL.revokeObjectURL(url);
      setShowDownloadModal(false);
    } catch (error) {
      console.error('Failed to download:', error);
    } finally {
      setIsDownloading(null);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    const statusLower = status?.toLowerCase();
    
    if (statusLower === 'activated') {
      return 'bg-green-100 text-green-800';
    } else if (statusLower === 'unactivated') {
      return 'bg-red-100 text-red-800';
    } else if (statusLower === 'n/a') {
      return 'bg-gray-100 text-gray-800';
    } else {
      return 'bg-gray-100 text-gray-800';
    }
  };

  const getExpirationBadgeClass = (expires: string) => {
    if (!expires || expires === 'N/A') {
      return 'bg-gray-100 text-gray-800';
    } else if (expires === 'Expired') {
      return 'bg-red-100 text-red-800';
    } else if (expires === 'Expires today') {
      return 'bg-yellow-100 text-yellow-800';
    } else if (expires.includes('days')) {
      const days = parseInt(expires);
      if (days <= 30) {
        return 'bg-orange-100 text-orange-800';
      } else {
        return 'bg-green-100 text-green-800';
      }
    }
    return 'bg-gray-100 text-gray-800';
  };

  // Updated to parse the API timestamp format and make it more readable
  const formatTimestamp = (timestamp: string) => {
    if (!timestamp) return 'N/A';
    
    try {
      // Handle the format "18/07/2025, 22.54.17"
      if (timestamp.includes(', ')) {
        const [datePart, timePart] = timestamp.split(', ');
        const [day, month, year] = datePart.split('/');
        const [hours, minutes] = timePart.split('.');
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthName = months[parseInt(month) - 1];
        
        // Format: "Jul 18, 2025 • 22:54"
        return `${monthName} ${parseInt(day)}, ${year} • ${hours}:${minutes}`;
      }
      
      return timestamp;
      
    } catch (error) {
      return timestamp;
    }
  };

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(pagination.totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <>
      <div className="space-y-4">
        {/* Current Ticket Info - Only show if we have ticket info and not controlled by parent */}
        {currentTicketInfo && propSelectedTicket && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Current Ticket: {currentTicketInfo.ticket_number}
                </h3>
                <p className="text-sm text-gray-600">
                  Status: <span className={`font-medium ${
                    currentTicketInfo.status === 'Completed' ? 'text-green-600' :
                    currentTicketInfo.status === 'Processing' ? 'text-blue-600' :
                    currentTicketInfo.status === 'Pending' ? 'text-yellow-600' :
                    'text-gray-600'
                  }`}>
                    {currentTicketInfo.status}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Records</p>
                <p className="text-2xl font-bold text-purple-600">{pagination.totalItems}</p>
              </div>
            </div>
          </div>
        )}

        {/* Ticket Filter and Action Buttons */}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex flex-wrap gap-3 items-center">
            <button
              onClick={() => setShowDeleteModal(true)}
              disabled={!selectedTicket}
              className={`flex items-center gap-2 px-4 py-2 ${!selectedTicket ? 
                "font-medium rounded-lg bg-gray-100 text-gray-400" : 
                "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete All
            </button>
            
            <button
              onClick={() => setShowDownloadModal(true)}
              disabled={!selectedTicket}
              className={`flex items-center gap-2 px-4 py-2 ${!selectedTicket ? 
                "font-medium rounded-lg bg-gray-100 text-gray-400" : 
                "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download Data
            </button>
          </div>

          {/* Items per page selector */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Show:</label>
            <select
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value={10}>10</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
              <option value={1000}>1000</option>
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
        </div>

        {/* Table with ticket_number column */}
        <div className="overflow-hidden rounded-lg border border-gray-200 shadow">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-purple-50 to-pink-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    No
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Serial Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Purchase Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Warranty
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Coverage Start
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Coverage End
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Expires In
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Fetched At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="text-center py-8">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                      </div>
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-8 text-gray-500">
                      No serial data available
                    </td>
                  </tr>
                ) : (
                  rows.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-purple-600">
                        {(index + 1) + ((currentPage -1) * itemsPerPage)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {row.serial_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {row.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          getStatusBadgeClass(row.activation_status)
                        }`}>
                          {row.activation_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {row.purchase_date || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {row.warranty_title || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {row.coverage_start_date || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {row.coverage_end_date || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          getExpirationBadgeClass(row.coverage_expires)
                        }`}>
                          {row.coverage_expires || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatTimestamp(row.timestamp)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Controls */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4">
            <div className="text-sm text-gray-700">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, pagination.totalItems)} of{' '}
              {pagination.totalItems} entries
            </div>

            <div className="flex items-center gap-2">
              {/* Previous button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Page numbers */}
              <div className="flex items-center gap-1">
                {currentPage > 3 && (
                  <>
                    <button
                      onClick={() => handlePageChange(1)}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                    >
                      1
                    </button>
                    {currentPage > 4 && <span className="px-2 text-gray-500">...</span>}
                  </>
                )}

                {getPageNumbers().map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                      currentPage === pageNum
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                        : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                {currentPage < pagination.totalPages - 2 && (
                  <>
                    {currentPage < pagination.totalPages - 3 && <span className="px-2 text-gray-500">...</span>}
                    <button
                      onClick={() => handlePageChange(pagination.totalPages)}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                    >
                      {pagination.totalPages}
                    </button>
                  </>
                )}
              </div>

              {/* Next button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Download Options Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Download IMEI Data</h3>
                <p className="text-gray-600">
                  Choose format and data to export
                  {selectedTicket && (
                    <span className="block text-sm text-purple-600 font-medium">
                      Ticket: {selectedTicket}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Format Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Format</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setSelectedFormat('excel')}
                  className={`px-4 py-3 rounded-lg border-2 transition-all ${
                    selectedFormat === 'excel'
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-300 hover:border-gray-400 text-gray-700'
                  }`}
                >
                  <svg className="w-5 h-5 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Excel (.xlsx)
                </button>
                <button
                  onClick={() => setSelectedFormat('json')}
                  className={`px-4 py-3 rounded-lg border-2 transition-all ${
                    selectedFormat === 'json'
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-300 hover:border-gray-400 text-gray-700'
                  }`}
                >
                  <svg className="w-5 h-5 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  JSON (.json)
                </button>
              </div>
            </div>

            {/* Download Options */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Data to Download</label>
              <div className="space-y-2">
                <button
                  onClick={() => onDownload(selectedFormat, 'all')}
                  disabled={isDownloading === `${selectedFormat}-all`}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-gray-600 group-hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">All Data</p>
                      <p className="text-sm text-gray-500">Export complete dataset</p>
                    </div>
                  </div>
                  {isDownloading === `${selectedFormat}-all` ? (
                    <svg className="animate-spin h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-gray-400 group-hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </button>

                <button
                  onClick={() => onDownload(selectedFormat, 'active')}
                  disabled={isDownloading === `${selectedFormat}-active`}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-gray-600 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">Active Only</p>
                      <p className="text-sm text-gray-500">Export only activated IMEIs</p>
                    </div>
                  </div>
                  {isDownloading === `${selectedFormat}-active` ? (
                    <svg className="animate-spin h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-gray-400 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </button>

                <button
                  onClick={() => onDownload(selectedFormat, 'inactive')}
                  disabled={isDownloading === `${selectedFormat}-inactive`}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-gray-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-gray-600 group-hover:text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">Inactive Only</p>
                      <p className="text-sm text-gray-500">Export non-activated IMEIs</p>
                    </div>
                  </div>
                  {isDownloading === `${selectedFormat}-inactive` ? (
                    <svg className="animate-spin h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-gray-400 group-hover:text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowDownloadModal(false)}
              className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Delete All IMEI Data</h3>
                <p className="text-gray-600">
                  This will remove all {pagination.totalItems} records
                  {selectedTicket && (
                    <span className="block text-sm text-purple-600 font-medium">
                      from ticket: {selectedTicket}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              Are you sure you want to delete all IMEI data? This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-all duration-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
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
                  'Delete All'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}