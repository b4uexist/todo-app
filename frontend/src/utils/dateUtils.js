import moment from 'moment-jalaali';

moment.loadPersian({ usePersianDigits: true, dialect: 'persian-modern' });

export const isValidDate = (dateString) => {
  if (!dateString) return false;
  
  const date = moment(dateString);
  return date.isValid();
};

export const toPersianDate = (dateString) => {
  if (!dateString || !isValidDate(dateString)) {
    return 'تاریخ نامعتبر';
  }
  
  return moment(dateString).format('jDD jMMMM jYYYY');
};

export const toRelativeDate = (dateString) => {
  if (!dateString || !isValidDate(dateString)) {
    return 'تاریخ نامعتبر';
  }
  
  const date = moment(dateString);
  const today = moment().startOf('day');
  const tomorrow = moment().add(1, 'day').startOf('day');
  const dayAfterTomorrow = moment().add(2, 'day').startOf('day');
  const yesterday = moment().subtract(1, 'day').startOf('day');
  
  if (date.isSame(today, 'day')) return 'امروز';
  if (date.isSame(tomorrow, 'day')) return 'فردا';
  if (date.isSame(dayAfterTomorrow, 'day')) return 'پس‌فردا';
  if (date.isSame(yesterday, 'day')) return 'دیروز';
  
  const diff = date.diff(today, 'days');
  
  if (diff > 0 && diff <= 7) {
    return `${diff} روز دیگر`;
  }
  
  if (diff < 0 && diff >= -7) {
    return `${Math.abs(diff)} روز قبل`;
  }
  
  return date.format('jDD jMMMM jYYYY');
};

export const toPersianDateFull = (dateString) => {
  if (!dateString || !isValidDate(dateString)) {
    return 'تاریخ نامعتبر';
  }
  
  return moment(dateString).format('jdddd، jDD jMMMM jYYYY');
};

export const toPersianTime = (timeString) => {
  if (!timeString) return '';
  
  const [hours, minutes] = timeString.split(':');
  return moment().hours(hours).minutes(minutes).format('HH:mm');
};
