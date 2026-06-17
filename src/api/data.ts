import api from './axios'; // or whatever your axios instance file is named

export interface DataItem {
  _id: string;
  ticket_number: string;
  company_code: string;
  serial: String;
  date: string;
}

export interface DataResponse {
  data: DataItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  ticket_number: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  ticket: {
    ticket_number: string;
    data_count: number;
    status: string;
    date: string;
    filter_date: string;
  };
  imported_count: number;
}

export interface DeleteResponse {
  message: string;
  deletedCount?: number;
}

// Get data by ticket number with pagination
export const getDataByTicket = async (ticketNumber: string, page: number = 1, limit: number = 10): Promise<DataResponse> => {
  // Fixed: Using URL parameter instead of query parameter
  const response = await api.get(`/data/${ticketNumber}?page=${page}&limit=${limit}`);
  return response.data;
};

// Upload Excel file
export const uploadExcelFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('excel', file);
  
  const response = await api.post('/data/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// Delete all data for a ticket
export const deleteDataByTicket = async (ticketNumber: string): Promise<DeleteResponse> => {
  const response = await api.delete(`/data/${ticketNumber}`);
  return response.data;
};