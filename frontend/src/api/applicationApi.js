import axiosInstance from './axiosInstance';

export const applicationApi = {
  getApplications: async (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);

    const queryString = queryParams.toString();
    const url = queryString ? `/applications?${queryString}` : '/applications';
    const response = await axiosInstance.get(url);
    return response.data;
  },

  getApplicationById: async (id) => {
    const response = await axiosInstance.get(`/applications/${id}`);
    return response.data;
  },

  createApplication: async (data) => {
    const response = await axiosInstance.post('/applications', data);
    return response.data;
  },

  updateApplication: async (id, data) => {
    const response = await axiosInstance.put(`/applications/${id}`, data);
    return response.data;
  },

  deleteApplication: async (id) => {
    await axiosInstance.delete(`/applications/${id}`);
  },

  updateStatus: async (id, status) => {
    const response = await axiosInstance.patch(`/applications/${id}/status`, { status });
    return response.data;
  },
};
