import api from './api';

export const reportService = {
  getSalesSummary: (period: string = 'daily') => 
    api.get(`/reports/sales-summary?period=${period}`),
  
  getLowStock: () => 
    api.get('/reports/low-stock'),
    
  exportCSV: async () => {
    try {
      const response = await api.get('/reports/export-csv', {
        responseType: 'blob',
      });

      // 2. Create a temporary URL for the downloaded file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // 3. Set the filename and trigger download
      link.setAttribute('download', `Business_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("You are not authorized to download this report.");
    }
  },
};