const STORAGE_KEY = 'anniversaries';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function getAll() {
  try {
    const data = wx.getStorageSync(STORAGE_KEY);
    return data || [];
  } catch (e) {
    console.error('Failed to get anniversaries:', e);
    return [];
  }
}

function getById(id) {
  const anniversaries = getAll();
  return anniversaries.find(item => item.id === id);
}

function save(anniversary) {
  const anniversaries = getAll();
  
  if (anniversary.id) {
    const index = anniversaries.findIndex(item => item.id === anniversary.id);
    if (index !== -1) {
      anniversaries[index] = {
        ...anniversaries[index],
        ...anniversary,
        updatedAt: new Date().toISOString()
      };
    }
  } else {
    const newAnniversary = {
      ...anniversary,
      id: generateUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    anniversaries.push(newAnniversary);
  }
  
  try {
    wx.setStorageSync(STORAGE_KEY, anniversaries);
    return true;
  } catch (e) {
    console.error('Failed to save anniversary:', e);
    return false;
  }
}

function remove(id) {
  let anniversaries = getAll();
  anniversaries = anniversaries.filter(item => item.id !== id);
  
  try {
    wx.setStorageSync(STORAGE_KEY, anniversaries);
    return true;
  } catch (e) {
    console.error('Failed to remove anniversary:', e);
    return false;
  }
}

function clear() {
  try {
    wx.setStorageSync(STORAGE_KEY, []);
    return true;
  } catch (e) {
    console.error('Failed to clear anniversaries:', e);
    return false;
  }
}

module.exports = {
  getAll,
  getById,
  save,
  remove,
  clear,
  generateUUID
};
