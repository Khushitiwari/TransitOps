const LICENSE_ALERT_DAYS = 30;

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const getLastNDays = (n) => {
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(startOfDay(d));
  }
  return days;
};

const formatDayKey = (date) => startOfDay(date).toISOString().slice(0, 10);

const parseDateRange = (query = {}, defaultDays = 30) => {
  const endDate = endOfDay(query.endDate ? new Date(query.endDate) : new Date());
  const startDate = startOfDay(
    query.startDate ? new Date(query.startDate) : new Date(endDate)
  );
  if (!query.startDate) {
    startDate.setDate(startDate.getDate() - (defaultDays - 1));
  }
  if (startDate > endDate) {
    return { startDate: endDate, endDate };
  }
  return { startDate, endDate };
};

const daysInRange = (startDate, endDate) => {
  const days = [];
  const cursor = startOfDay(startDate);
  const end = startOfDay(endDate);
  while (cursor <= end) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
};

export {
  LICENSE_ALERT_DAYS,
  startOfDay,
  endOfDay,
  getLastNDays,
  formatDayKey,
  parseDateRange,
  daysInRange,
};
