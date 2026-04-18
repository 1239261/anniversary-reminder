const lunar = require('./lunar.js');

function getToday() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  };
}

function getSolarDateForAnniversary(anniversary) {
  if (anniversary.dateType === 'solar') {
    const today = getToday();
    let targetYear = today.year;
    
    const targetDate = new Date(targetYear, anniversary.date.month - 1, anniversary.date.day);
    const todayDate = new Date(today.year, today.month - 1, today.day);
    
    if (targetDate < todayDate) {
      if (anniversary.repeatType === 'yearly') {
        targetYear = today.year + 1;
      } else {
        return {
          date: {
            year: anniversary.date.year,
            month: anniversary.date.month,
            day: anniversary.date.day
          },
          isPast: true,
          isToday: false
        };
      }
    }
    
    const checkDate = new Date(targetYear, anniversary.date.month - 1, anniversary.date.day);
    const todayStart = new Date(today.year, today.month - 1, today.day);
    const isToday = checkDate.getTime() === todayStart.getTime();
    
    return {
      date: {
        year: targetYear,
        month: anniversary.date.month,
        day: anniversary.date.day
      },
      isPast: false,
      isToday
    };
  } else {
    return getSolarDateForLunarAnniversary(anniversary);
  }
}

function getSolarDateForLunarAnniversary(anniversary) {
  const today = getToday();
  const lunarDate = anniversary.lunarDate || anniversary.date;
  
  let targetYear = today.year;
  let solarDate = lunar.lunarToSolar(targetYear, lunarDate.month, lunarDate.day, lunarDate.isLeapMonth);
  let targetDate = new Date(solarDate.year, solarDate.month - 1, solarDate.day);
  let todayDate = new Date(today.year, today.month - 1, today.day);
  
  if (targetDate < todayDate) {
    if (anniversary.repeatType === 'yearly') {
      targetYear = today.year + 1;
      solarDate = lunar.lunarToSolar(targetYear, lunarDate.month, lunarDate.day, lunarDate.isLeapMonth);
      targetDate = new Date(solarDate.year, solarDate.month - 1, solarDate.day);
    } else {
      const originalSolar = lunar.lunarToSolar(lunarDate.year, lunarDate.month, lunarDate.day, lunarDate.isLeapMonth);
      return {
        date: originalSolar,
        isPast: true,
        isToday: false
      };
    }
  }
  
  const isToday = targetDate.getTime() === todayDate.getTime();
  
  return {
    date: solarDate,
    isPast: false,
    isToday
  };
}

function calculateDaysRemaining(anniversary) {
  const today = getToday();
  const todayStart = new Date(today.year, today.month - 1, today.day);
  
  const targetInfo = getSolarDateForAnniversary(anniversary);
  
  if (targetInfo.isPast && anniversary.repeatType === 'once') {
    return {
      days: 0,
      text: '已过',
      isPast: true,
      isToday: false
    };
  }
  
  if (targetInfo.isToday) {
    return {
      days: 0,
      text: '今天',
      isPast: false,
      isToday: true
    };
  }
  
  const targetDate = new Date(targetInfo.date.year, targetInfo.date.month - 1, targetInfo.date.day);
  const diffTime = targetDate.getTime() - todayStart.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return {
    days: diffDays,
    text: diffDays === 1 ? '明天' : `${diffDays}天后`,
    isPast: false,
    isToday: false
  };
}

function formatDisplayDate(anniversary) {
  if (anniversary.dateType === 'solar') {
    const d = anniversary.date;
    return `${d.year}年${d.month}月${d.day}日`;
  } else {
    const d = anniversary.lunarDate || anniversary.date;
    let text = `${d.year}年`;
    if (d.isLeapMonth) text += '闰';
    text += `${d.month}月${d.day}日`;
    return text + ' (农历)';
  }
}

function formatSolarDisplayDate(date) {
  return `${date.year}年${date.month}月${date.day}日`;
}

module.exports = {
  getToday,
  getSolarDateForAnniversary,
  getSolarDateForLunarAnniversary,
  calculateDaysRemaining,
  formatDisplayDate,
  formatSolarDisplayDate
};
