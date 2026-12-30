const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

export const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return `${SERVER_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const formatDate = (dateStr, includeTime = false) => {
  if (!dateStr) return 'No due date';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  const options = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return date.toLocaleDateString('en-US', options);
};

export const toDateInputValue = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'completed') return false;
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (typeof error === 'string') return error;
  return error?.response?.data?.message || error?.message || fallback;
};

export const cn = (...classes) => classes.filter(Boolean).join(' ');
