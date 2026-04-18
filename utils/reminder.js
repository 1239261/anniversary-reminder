const STORAGE_KEY = 'reminder_auth';

function requestAuth() {
  return new Promise((resolve, reject) => {
    wx.getSetting({
      success(res) {
        if (res.authSetting['scope.subscribeMessage']) {
          resolve({ authorized: true });
        } else {
          wx.requestSubscribeMessage({
            tmplIds: ['YOUR_TEMPLATE_ID'],
            success(msgRes) {
              if (msgRes['YOUR_TEMPLATE_ID'] === 'accept') {
                saveAuthStatus(true);
                resolve({ authorized: true });
              } else if (msgRes['YOUR_TEMPLATE_ID'] === 'reject') {
                saveAuthStatus(false);
                resolve({ authorized: false, reason: 'rejected' });
              } else {
                resolve({ authorized: false, reason: msgRes.errMsg });
              }
            },
            fail(err) {
              reject(err);
            }
          });
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

function checkAuthStatus() {
  try {
    const status = wx.getStorageSync(STORAGE_KEY);
    return status === true;
  } catch (e) {
    return false;
  }
}

function saveAuthStatus(authorized) {
  try {
    wx.setStorageSync(STORAGE_KEY, authorized);
  } catch (e) {
    console.error('Failed to save auth status:', e);
  }
}

function requestReminderAuth() {
  return new Promise((resolve, reject) => {
    wx.showModal({
      title: '开启提醒',
      content: '订阅消息可让您在新的一年开始时收到提醒。是否授权接收订阅消息？',
      confirmText: '授权',
      cancelText: '暂不',
      success(res) {
        if (res.confirm) {
          requestAuth()
            .then(result => {
              if (result.authorized) {
                wx.showToast({
                  title: '授权成功',
                  icon: 'success'
                });
              } else {
                wx.showToast({
                  title: '您已拒绝授权',
                  icon: 'none'
                });
              }
              resolve(result);
            })
            .catch(err => {
              wx.showToast({
                title: '授权失败',
                icon: 'none'
              });
              reject(err);
            });
        } else {
          resolve({ authorized: false, reason: 'cancelled' });
        }
      }
    });
  });
}

function sendReminderMessage(anniversary) {
  return new Promise((resolve, reject) => {
    if (!checkAuthStatus()) {
      resolve({ success: false, reason: 'not_authorized' });
      return;
    }

    const templateId = 'YOUR_TEMPLATE_ID';
    
    wx.requestSubscribeMessage({
      tmplIds: [templateId],
      success(msgRes) {
        if (msgRes[templateId] === 'accept') {
          console.log('Subscribe message accepted for:', anniversary.title);
          resolve({ success: true });
        } else {
          resolve({ success: false, reason: 'rejected' });
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

function openSettings() {
  wx.openSetting({
    success(res) {
      if (res.authSetting['scope.subscribeMessage']) {
        saveAuthStatus(true);
        wx.showToast({
          title: '已开启订阅',
          icon: 'success'
        });
      }
    }
  });
}

module.exports = {
  requestAuth,
  checkAuthStatus,
  saveAuthStatus,
  requestReminderAuth,
  sendReminderMessage,
  openSettings
};
