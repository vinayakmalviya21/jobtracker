import axiosInstance from './axiosInstance';

export const dashboardApi = {
  getSummary: async () => {
    const response = await axiosInstance.get('/dashboard/summary');
    return response.data;
  },
};
