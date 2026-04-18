const storage = require('../../utils/storage.js');
const lunar = require('../../utils/lunar.js');
const dateCalculator = require('../../utils/dateCalculator.js');
const reminder = require('../../utils/reminder.js');

Page({
  data: {
    title: '',
    dateType: 'solar',
    solarDate: '',
    lunarDate: {
      year: 2000,
      month: 1,
      day: 1,
      isLeapMonth: false
    },
    repeatType: 'yearly',
    reminderEnabled: true,
    lunarYears: [],
    lunarMonths: [],
    lunarDays: [],
    lunarPickerValue: [0, 0, 0],
    previewText: ''
  },

  onLoad() {
    this.initLunarPickers();
    this.updatePreview();
  },

  initLunarPickers() {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = 1900; y <= 2100; y++) {
      years.push(y);
    }
    
    const months = [];
    for (let m = 1; m <= 12; m++) {
      months.push(m);
    }
    
    const days = [];
    for (let d = 1; d <= 30; d++) {
      days.push(d);
    }
    
    const defaultYearIndex = years.indexOf(2000);
    const defaultMonthIndex = 0;
    const defaultDayIndex = 0;
    
    this.setData({
      lunarYears: years,
      lunarMonths: months,
      lunarDays: days,
      lunarPickerValue: [defaultYearIndex, defaultMonthIndex, defaultDayIndex]
    });
  },

  onTitleInput(e) {
    this.setData({
      title: e.detail.value
    });
    this.updatePreview();
  },

  onDateTypeChange(e) {
    const dateType = e.currentTarget.dataset.type;
    this.setData({
      dateType
    });
    this.updatePreview();
  },

  onSolarDateChange(e) {
    const solarDate = e.detail.value;
    const parts = solarDate.split('-');
    
    this.setData({
      solarDate,
      lunarDate: {
        year: parseInt(parts[0]),
        month: parseInt(parts[1]),
        day: parseInt(parts[2]),
        isLeapMonth: false
      }
    });
    this.updatePreview();
  },

  onLunarDateChange(e) {
    const value = e.detail.value;
    const years = this.data.lunarYears;
    const months = this.data.lunarMonths;
    const days = this.data.lunarDays;
    
    const year = years[value[0]];
    const month = months[value[1]];
    const day = days[value[2]];
    
    const yearInfo = lunar.getLunarYearInfo(year);
    const isLeapMonth = yearInfo.leapMonth > 0 && value[1] === yearInfo.leapMonth - 1;
    
    this.setData({
      lunarDate: {
        year,
        month,
        day,
        isLeapMonth
      },
      lunarPickerValue: value
    });
    
    this.updateLunarDays(year, month);
    this.updatePreview();
  },

  updateLunarDays(year, month) {
    const daysInMonth = lunar.getLunarMonthDays(year, month);
    const days = [];
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }
    this.setData({
      lunarDays: days
    });
  },

  onRepeatTypeChange(e) {
    this.setData({
      repeatType: e.currentTarget.dataset.type
    });
    this.updatePreview();
  },

  onReminderChange(e) {
    const reminderEnabled = e.detail.value;
    
    if (reminderEnabled) {
      reminder.requestReminderAuth().then(result => {
        if (!result.authorized) {
          this.setData({
            reminderEnabled: false
          });
        } else {
          this.setData({
            reminderEnabled: true
          });
        }
      }).catch(() => {
        this.setData({
          reminderEnabled: false
        });
      });
    } else {
      this.setData({
        reminderEnabled: false
      });
    }
  },

  updatePreview() {
    const { title, dateType, solarDate, lunarDate, repeatType } = this.data;
    
    if (!title) {
      this.setData({
        previewText: ''
      });
      return;
    }
    
    let preview = `【${title}】`;
    
    if (dateType === 'solar' && solarDate) {
      const parts = solarDate.split('-');
      preview += ` ${parts[0]}年${parseInt(parts[1])}月${parseInt(parts[2])}日`;
    } else if (dateType === 'lunar') {
      let lunarText = `${lunarDate.year}年`;
      if (lunarDate.isLeapMonth) lunarText += '闰';
      lunarText += `${lunarDate.month}月${lunarDate.day}日(农历)`;
      preview += ` ${lunarText}`;
    } else {
      preview = '';
      this.setData({
        previewText: preview
      });
      return;
    }
    
    const today = dateCalculator.getToday();
    
    if (dateType === 'solar') {
      const parts = solarDate.split('-');
      const targetDate = {
        dateType: 'solar',
        date: {
          year: parseInt(parts[0]),
          month: parseInt(parts[1]),
          day: parseInt(parts[2])
        },
        repeatType
      };
      const countdown = dateCalculator.calculateDaysRemaining(targetDate);
      preview += ` - ${countdown.text}`;
    } else {
      const targetDate = {
        dateType: 'lunar',
        lunarDate,
        repeatType
      };
      const countdown = dateCalculator.calculateDaysRemaining(targetDate);
      preview += ` - ${countdown.text}`;
    }
    
    this.setData({
      previewText: preview
    });
  },

  onSave() {
    const { title, dateType, solarDate, lunarDate, repeatType, reminderEnabled } = this.data;
    
    if (!title.trim()) {
      wx.showToast({
        title: '请输入标题',
        icon: 'none'
      });
      return;
    }
    
    if (dateType === 'solar' && !solarDate) {
      wx.showToast({
        title: '请选择日期',
        icon: 'none'
      });
      return;
    }
    
    let anniversary;
    
    if (dateType === 'solar') {
      const parts = solarDate.split('-');
      anniversary = {
        title: title.trim(),
        dateType: 'solar',
        date: {
          year: parseInt(parts[0]),
          month: parseInt(parts[1]),
          day: parseInt(parts[2])
        },
        repeatType,
        reminderEnabled
      };
    } else {
      anniversary = {
        title: title.trim(),
        dateType: 'lunar',
        lunarDate,
        repeatType,
        reminderEnabled
      };
    }
    
    const success = storage.save(anniversary);
    
    if (success) {
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } else {
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    }
  },

  onCancel() {
    wx.navigateBack();
  }
})
