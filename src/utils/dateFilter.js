export const formatLocalDateInput = (dateObj = new Date()) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getOffsetDateInput = (daysDelta) => {
  const target = new Date();
  target.setDate(target.getDate() + daysDelta);
  return formatLocalDateInput(target);
};

export const toLocalDayBoundary = (dateStr, isEndOfDay) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return isEndOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);
};

export const buildDateFilterParams = ({ dateFilterType, selectedDate, customStartDate, customEndDate }) => {
  if (dateFilterType === 'all') {
    return { isValid: true, params: {} };
  }

  if (dateFilterType === 'date') {
    if (!selectedDate) return { isValid: false, params: {} };
    return {
      isValid: true,
      params: {
        dateFilter: 'date',
        startDate: toLocalDayBoundary(selectedDate, false).toISOString(),
        endDate: toLocalDayBoundary(selectedDate, true).toISOString()
      }
    };
  }

  if (dateFilterType === 'week' || dateFilterType === 'month') {
    const startStr = getOffsetDateInput(dateFilterType === 'week' ? -6 : -29);
    const endStr = formatLocalDateInput(new Date());
    return {
      isValid: true,
      params: {
        dateFilter: dateFilterType,
        startDate: toLocalDayBoundary(startStr, false).toISOString(),
        endDate: toLocalDayBoundary(endStr, true).toISOString()
      }
    };
  }

  if (dateFilterType === 'custom') {
    if (!customStartDate || !customEndDate) return { isValid: false, params: {} };
    if (customStartDate > customEndDate) return { isValid: false, error: 'invalid_range', params: {} };
    return {
      isValid: true,
      params: {
        dateFilter: 'custom',
        startDate: toLocalDayBoundary(customStartDate, false).toISOString(),
        endDate: toLocalDayBoundary(customEndDate, true).toISOString()
      }
    };
  }

  return { isValid: true, params: {} };
};

export const matchesLocalDateRange = (dateValue, dateParams) => {
  if (!dateParams?.startDate && !dateParams?.endDate) return true;
  if (!dateValue) return false;
  const itemTime = new Date(dateValue).getTime();
  if (Number.isNaN(itemTime)) return false;

  if (dateParams.startDate && itemTime < new Date(dateParams.startDate).getTime()) {
    return false;
  }
  if (dateParams.endDate && itemTime > new Date(dateParams.endDate).getTime()) {
    return false;
  }
  return true;
};
