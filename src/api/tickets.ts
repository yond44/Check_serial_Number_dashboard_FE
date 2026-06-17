import api from './axios';
import axios from './axios';

export interface Ticket {
  _id: string;
  ticket_number: string;
  data_count: number;
  company_code: string;
  discount: number;
  current_dollar_price: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
  date: string;
}

export interface TicketAllProgress {
  _id: string;
  ticket_number: string;
  data_count: number;
  company_code: string;
  discount: number;
  price: number;
  current_dollar_price: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
  date: string;
  done: number;
  percent: number;
}

export interface CreateTicketData {
  data_count: number;
  company_code: string;
}

export interface TicketOption {
  _id: string;
  ticket_number: string;
}

export interface ProgressData {
  total: number;
  done: number;
  percent: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
}

// Existing ticket CRUD operations
export const getTickets = (companyCode : string) => axios.get<Ticket[]>(`/tickets?company_code=${companyCode}`);
export const createTicket = (data: CreateTicketData) => axios.post<Ticket>('/tickets', data);
export const updateTicket = (id: string, data: Partial<CreateTicketData>) => axios.put<Ticket>(`/tickets/${id}`, data);
export const deleteTicket = (id: string) => axios.delete(`/tickets/${id}`);

// New progress tracking functions
export const getTicketProgress = (ticketNumber: string) => {
  return axios.get<ProgressData>(`/tickets/progress?ticket_number=${ticketNumber}`);
};

export const getTicketNumberList = (companyCode?: string) => {
  return axios.get<TicketOption[]>(`/tickets/ticket-numbers?company_code=${companyCode}`);
};

export const getSerialTicket = (companyCode: string, serialDeleted: string) => {
  return axios.get<TicketOption[]>(`/tickets/ticket-numbers?company_code=${companyCode}&serial_deleted=${serialDeleted}`);
};

export const getCoverageTicket = (companyCode: string, coverageDeleted: string) => {
  return axios.get<TicketOption[]>(`/tickets/ticket-numbers?company_code=${companyCode}&coverage_deleted=${coverageDeleted}`);
};

// Legacy functions (kept for backward compatibility)
export const fetchProgress = () => api.get('/tickets/progress');

export const getTicketAllProgress = (companyCode?: string) => {
  return axios.get<TicketAllProgress[]>(`/tickets/all-progress?company_code=${companyCode}`);
};

export const fetchLastTicket = () => api.get('/tickets/last');

// Get last ticket info
export const getLastTicket = (ticketNumber?: string) => {
  const params = ticketNumber ? `?ticket_number=${ticketNumber}` : '';
  return axios.get(`/tickets/last${params}`);
};