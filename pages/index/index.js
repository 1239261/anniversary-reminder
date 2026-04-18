const storage = require('../../utils/storage.js');
const dateCalculator = require('../../utils/dateCalculator.js');
const reminder = require('../../utils/reminder.js');

Page({
  data: {
    anniversaries: []
  },

  onLoad() {
    this.loadAnniversaries();
  },

  onShow() {
    this.loadAnniversaries();
  },

  loadAnniversaries() {
    const anniversaries = storage.getAll();
    const today = dateCalculator.getToday();
    
    const processedAnniversaries = anniversaries.map(item => {
      const countdown = dateCalculator.calculateDaysRemaining(item);
      const displayDate = dateCalculator.formatDisplayDate(item);
      
      return {
        ...item,
        countdown,
        displayDate
      };
    });
    
    processedAnniversaries.sort((a, b) => {
      if (a.countdown.isToday && !b.countdown.isToday) return -1;
      if (!a.countdown.isToday && b.countdown.isToday) return 1;
      if (a.countdown.isPast && !b.countdown.isPast) return 1;
      if (!a.countdown.isPast && b.countdown.isPast) return -1;
      return a.countdown.days - b.countdown.days;
    });
    
    this.setData({
      anniversaries: processedAnniversaries
    });
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    });
  },

  goToEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/edit/edit?id=${id}`
    });
  },

  deleteAnniversary(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.anniversaries.find(a => a.id === id);
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${item.title}"吗？`,
      confirmText: '删除',
      confirmColor: '#ff6b6b',
      success: (res) => {
        if (res.confirm) {
          storage.remove(id);
          this.loadAnniversaries();
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  toggleReminder(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.anniversaries.find(a => a.id === id);
    
    if (!item.reminderEnabled) {
      reminder.requestReminderAuth().then(result => {
        if (result.authorized) {
          const updated = storage.getById(id);
          updated.reminderEnabled = true;
          storage.save(updated);
          this.loadAnniversaries();
        }
      });
    } else {
      const updated = storage.getById(id);
      updated.reminderEnabled = false;
      storage.save(updated);
      this.loadAnniversaries();
      wx.showToast({
        title: '提醒已关闭',
        icon: 'none'
      });
    }
  }
})
