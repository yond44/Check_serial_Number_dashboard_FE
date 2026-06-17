import api from './axios';
import axios from './axios';

// Define the ImeiRow interface with new fields
export interface ImeiRow {
  serial_number: string;
  type: string;
  activation_status: string;
  purchase_date: string;        
  warranty_title: string;       
  coverage_start_date: string;
  coverage_end_date: string;    
  coverage_expires: string;
  timestamp: string;
  ticket_number: string; // Added ticket_number field
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  ticket?: {
    ticket_number: string;
    status: string;
  };
}

export type DownloadStatus = 'all' | 'active' | 'inactive';
export type DownloadFormat = 'excel' | 'json';

// Updated fetchImei with ticket number support
export const fetchImei = (page: number = 1, limit: number = 10, ticketNumber?: string) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  
  if (ticketNumber) {
    params.append('ticket_number', ticketNumber);
  }
  
  return axios.get<PaginatedResponse<ImeiRow>>(`/imei?${params.toString()}`);
};

export const countImei = () => api.get('/imei/count');

export const deleteAllImei = (ticket_number: string) => api.delete(`/imei/${ticket_number}`);

// Updated downloadImei with ticket number support
export const downloadImei = (format: DownloadFormat, status: DownloadStatus = 'all', ticketNumber?: string) => {
  const params = new URLSearchParams({
    format,
    status,
  });
  
  if (ticketNumber) {
    params.append('ticket_number', ticketNumber);
  }
  
  return api.get(`/imei/download?${params.toString()}`, { 
    responseType: format === 'excel' ? 'blob' : 'json' 
  });
};

// Legacy function (kept for backward compatibility)
export const downloadImeiLegacy = (format: DownloadFormat, status: DownloadStatus = 'all') => {
  const params = new URLSearchParams({
    format,
    ...(status !== 'all' && { status })
  });
  
  return api.get(`/imei/download?${params.toString()}`, { 
    responseType: format === 'excel' ? 'blob' : 'json' 
  });
};

// Additional utility functions
export const getImeiByTicket = (ticketNumber: string, page: number = 1, limit: number = 10) => {
  return fetchImei(page, limit, ticketNumber);
};

export const downloadImeiByTicket = (ticketNumber: string, format: DownloadFormat, status: DownloadStatus = 'all') => {
  return downloadImei(format, status, ticketNumber);
};