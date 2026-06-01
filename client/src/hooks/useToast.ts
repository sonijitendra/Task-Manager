import toast from 'react-hot-toast';

export function useToast() {
  return {
    success: (message: string) =>
      toast.success(message, {
        style: {
          background: '#1e293b',
          color: '#f1f5f9',
          border: '1px solid #334155',
        },
        iconTheme: {
          primary: '#10b981',
          secondary: '#f1f5f9',
        },
      }),

    error: (message: string) =>
      toast.error(message, {
        style: {
          background: '#1e293b',
          color: '#f1f5f9',
          border: '1px solid #334155',
        },
        iconTheme: {
          primary: '#f43f5e',
          secondary: '#f1f5f9',
        },
      }),

    loading: (message: string) =>
      toast.loading(message, {
        style: {
          background: '#1e293b',
          color: '#f1f5f9',
          border: '1px solid #334155',
        },
      }),

    dismiss: (toastId?: string) => toast.dismiss(toastId),
  };
}
