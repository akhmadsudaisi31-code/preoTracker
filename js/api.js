const API_URL = "https://script.google.com/macros/s/AKfycbwW8GqZzaf3IgXROtSvjRVOlgAnzBD99WVcqVs1oRUkpbZh2pFpDPEw3NUsaC6ib_edrw/exec"; // URL dari Web App Google Apps Script

async function fetchAPI(action, payload = {}) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify({ action, ...payload }),
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      }
    });
    
    if (!response.ok) throw new Error('Network response was not ok');
    
    const result = await response.json();
    if (result.status === 'error') {
      throw new Error(result.message);
    }
    
    return result.data || result;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Global State
let ORDERS = [];
let PRODUCTS = [];
let CURRENT_UNIT = 'all';

async function loadData() {
  const container = document.getElementById('orders-container');
  if (container) container.innerHTML = '<div class="loading-state">Memuat data dari server...</div>';
  try {
    const [ordersResult, productsResult] = await Promise.all([
      fetchAPI('getOrders'),
      fetchAPI('getProducts')
    ]);
    
    ORDERS = ordersResult;
    PRODUCTS = productsResult;
    
    renderOrders();
    updateStats();
  } catch (error) {
    const container = document.getElementById('orders-container');
    if (container) {
      container.innerHTML = '<div class="loading-state" style="color:red">Gagal memuat data. Periksa koneksi internet.</div>';
    }
  }
}