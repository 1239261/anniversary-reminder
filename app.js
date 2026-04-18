App({
  globalData: {
    userInfo: null
  },
  
  onLaunch() {
    this.checkAndInitData();
  },
  
  checkAndInitData() {
    const anniversaries = wx.getStorageSync('anniversaries');
    if (!anniversaries) {
      wx.setStorageSync('anniversaries', []);
    }
  }
})
