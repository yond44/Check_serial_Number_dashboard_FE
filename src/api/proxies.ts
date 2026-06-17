// api/proxies.ts
import api from './axios'; // Fixed the import

export interface ProxySet {
  _id: string;
  proxy_set: string;
  expire_date: string;
  proxies: string[];
  proxies_count: number;
  date: string;
  filter_date: string;
  status?: 'Active' | 'Inactive';
  remaining_time?: string | null;
}

export interface ProxyListResponse {
  success: boolean;
  summary: {
    total: number;
    active: number;
    inactive: number;
    total_proxies: number;
  };
  data: ProxySet[];
}

export const uploadProxyFile = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/proxies/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getProxySets = async () => {
  return api.get<ProxyListResponse>('/proxies/sets');
};

export const getProxySet = async (proxySet: string) => {
  return api.get(`/proxies/set/${proxySet}`);
};

// Fixed: Changed the route to match backend
export const deleteProxySet = async (proxySet: string) => {
  return api.delete(`/proxies/${proxySet}`);
};

// This endpoint doesn't exist in your backend routes, so you might need to add it
// or remove this function if bulk delete is not supported
export const deleteProxySets = async (proxySets: string[]) => {
  return api.delete('/proxies/sets', { data: { proxy_sets: proxySets } });
};