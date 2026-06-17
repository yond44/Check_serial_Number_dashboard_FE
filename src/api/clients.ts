// api/imei.ts
import api from './axios';
import axios from './axios';

// Define the ImeiRow interface with new fields
// api/imei.ts
export interface Client {
  _id: string;
  company_name: string;
  status: string;
  company_code: string;        
}

export interface CreateClientData {
    company_name: string;
}

export interface StatusClientData {
    status: string;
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
}

export type DownloadStatus = 'all' | 'active' | 'inactive';
export type DownloadFormat = 'excel' | 'json';

export const fetchClients = (page: number = 1, limit: number = 10) => {
  return axios.get<PaginatedResponse<Client>>(`/clients?page=${page}&limit=${limit}`);
};
export const createClient = (data: CreateClientData) => axios.post<CreateClientData>('/clients', data);
export const updateClient = (id: string, data: Partial<CreateClientData>) => axios.put<CreateClientData>(`/clients/${id}`, data);
export const changeStatus = (id: string, data: Partial<StatusClientData>) => axios.put<StatusClientData>(`/clients/status/${id}`, data);
export const getAllClients = (status: string) => axios.get<Client[]>(`/clients/all?status=${status}`);
export const deleteClient = (id: string) => axios.delete(`/clients/${id}`);