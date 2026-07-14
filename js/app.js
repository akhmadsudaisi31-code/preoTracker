document.addEventListener('DOMContentLoaded', () => {
  // Panggil data asli dari Google Apps Script
  loadData();
});

function enterApp(unit) {
  CURRENT_UNIT = unit;
  
  // Set header title
  const title = unit === 'A' ? '🧆 مطبخ رشيده' : '🍲 Dapoer Hot';
  document.getElementById('header-title').textContent = title;
  document.getElementById('header-subtitle').textContent = '';
  
  // Update UI
  document.getElementById('entry-screen').classList.add('hide');
  document.getElementById('main-app').classList.remove('hide');
  
  // Fixed unit for order form
  document.getElementById('input-unit').value = unit;
  
  renderOrders();
  renderMenu();
  updateStats();
  switchMainTab('dashboard');
}

function exitApp() {
  document.getElementById('main-app').classList.add('hide');
  document.getElementById('entry-screen').classList.remove('hide');
  CURRENT_UNIT = 'all';
}

function switchMainTab(tab) {
  // Hide all tab views
  document.querySelectorAll('.tab-view').forEach(el => el.classList.remove('active'));
  // Deactivate nav icons
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  
  // Show active
  document.getElementById('tab-' + tab).classList.add('active');
  event.currentTarget.classList.add('active');
}

function updateStats() {
  let pending = 0, proses = 0, selesai = 0, omzet = 0;
  
  ORDERS.forEach(o => {
    if (CURRENT_UNIT !== 'all' && o.seller_id !== CURRENT_UNIT) return;
    
    if (o.status === 'Baru') pending++;
    else if (o.status === 'Diproses' || o.status === 'Siap') proses++;
    else if (o.status === 'Selesai') {
      selesai++;
      omzet += parseInt(o.total_biaya) || 0;
    }
  });
  
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-proses').textContent = proses;
  document.getElementById('stat-selesai').textContent = selesai;
  document.getElementById('stat-omzet').textContent = formatRp(omzet);
}

function renderOrders() {
  const container = document.getElementById('orders-container');
  const statusFilter = document.getElementById('filter-status').value;
  
  let html = '';
  let filtered = ORDERS.filter(o => {
    if (CURRENT_UNIT !== 'all' && o.seller_id !== CURRENT_UNIT) return false;
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    return true;
  });
  
  if (filtered.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-muted);">Belum ada order.</div>';
    return;
  }
  
  filtered.forEach(o => {
    const itemsHtml = (o.items || []).map(i => `<p>${i.qty}x ${i.nama_produk}</p>`).join('');
    const unitName = o.seller_id === 'A' ? 'مطبخ رشيده' : 'Dapoer Hot';
    
    html += `
      <div class="order-card" onclick="openDetailModal('${o.order_id}')" style="cursor:pointer;" title="Klik untuk lihat detail">
        <div class="order-card-header">
          <div>
            <div class="order-name">${o.nama_pelanggan}</div>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${unitName}</div>
          </div>
          <div class="status-badge status-${o.status}">${o.status}</div>
        </div>
        <div class="order-details">
          ${itemsHtml}
          <p style="margin-top:8px; font-size:11px;">📅 Ambil: ${new Date(o.tanggal_ambil_kirim).toLocaleDateString('id-ID')}</p>
        </div>
        <div class="order-total">
          <span style="font-size:12px; font-weight:600; color:${o.status_bayar==='Lunas'?'#16a085':'#d35400'}">${o.status_bayar}</span>
          <span>${formatRp(o.total_biaya)}</span>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
}

function openDetailModal(orderId) {
  const order = ORDERS.find(o => o.order_id === orderId);
  if (!order) return;
  
  const unitName = order.seller_id === 'A' ? 'مطبخ رشيده' : 'Dapoer Hot';
  const itemsHtml = (order.items || []).map(i => `
    <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:14px;">
      <span>${i.qty}x ${i.nama_produk}</span>
      <span>${formatRp(i.subtotal)}</span>
    </div>
  `).join('');

  const waLink = order.kontak_wa ? `https://wa.me/${order.kontak_wa.replace(/^0/, '62')}` : '#';
  
  document.getElementById('detail-body').innerHTML = `
    <div style="margin-bottom:16px;">
      <h4 style="font-size:20px; color:var(--text-main); margin-bottom:4px;">${order.nama_pelanggan}</h4>
      <p style="font-size:13px; color:var(--text-muted);">${unitName}</p>
    </div>
    
    <div style="background:#f7f9fc; padding:12px; border-radius:12px; margin-bottom:16px; font-size:13px;">
      <div style="margin-bottom:8px;"><strong>Status Pesanan:</strong> <span class="status-badge status-${order.status}" style="display:inline-block; margin-left:8px;">${order.status}</span></div>
      <div style="margin-bottom:8px;"><strong>Tanggal Ambil/Kirim:</strong> ${new Date(order.tanggal_ambil_kirim).toLocaleDateString('id-ID')}</div>
      <div style="margin-bottom:8px;"><strong>Status Bayar:</strong> ${order.status_bayar}</div>
      <div style="margin-bottom:4px;"><strong>No WA:</strong> ${order.kontak_wa || '-'}</div>
      ${order.catatan ? `<div style="margin-top:8px; padding-top:8px; border-top:1px dashed #ddd; color:var(--text-main);"><strong>Catatan:</strong> <i>"${order.catatan}"</i></div>` : ''}
      ${order.kontak_wa ? `<a href="${waLink}" target="_blank" class="btn btn-outline" style="display:inline-block; padding:6px 12px; font-size:12px; margin-top:8px; text-decoration:none; color:#27ae60; border-color:#27ae60;">💬 Chat via WhatsApp</a>` : ''}
    </div>

    <div style="margin-bottom:16px;">
      <h5 style="margin-bottom:8px; font-size:14px; color:var(--text-muted);">Daftar Pesanan:</h5>
      ${itemsHtml}
      <div style="display:flex; justify-content:space-between; margin-top:12px; padding-top:12px; border-top:1px dashed #ddd; font-weight:700; font-size:16px;">
        <span>Total Biaya</span>
        <span>${formatRp(order.total_biaya)}</span>
      </div>
    </div>
  `;
  
  let footerHtml = '';
  if (order.status !== 'Selesai' && order.status !== 'Batal') {
    footerHtml = `<button class="btn btn-primary" style="width:100%; background:var(--green); box-shadow:0 4px 12px rgba(29, 209, 161, 0.3);" onclick="markAsSelesai('${order.order_id}')">✅ Tandai Selesai</button>`;
  } else {
    footerHtml = `<button class="btn btn-outline" style="width:100%;" onclick="closeDetailModal()">Tutup</button>`;
  }
  
  document.getElementById('detail-footer').innerHTML = footerHtml;
  document.getElementById('modal-detail').classList.remove('hide');
}

function closeDetailModal() {
  document.getElementById('modal-detail').classList.add('hide');
}

async function markAsSelesai(orderId) {
  const order = ORDERS.find(o => o.order_id === orderId);
  if (!order) return;
  
  // Optimistic UI update
  order.status = 'Selesai';
  if (order.status_bayar === 'Belum') {
    order.status_bayar = 'Lunas';
  }
  
  closeDetailModal();
  renderOrders();
  updateStats();
  
  if (API_URL !== "GANTI_DENGAN_URL_WEB_APP_ANDA") {
    try {
      await fetchAPI('updateOrderStatus', { order_id: orderId, status: 'Selesai', status_bayar: order.status_bayar });
    } catch (e) {
      alert("Gagal mengupdate status di server");
    }
  }
}

// Menu Logic
function renderMenu() {
  const container = document.getElementById('menu-container');
  let html = '';
  
  const unitProducts = PRODUCTS.filter(p => p.seller_id === CURRENT_UNIT);
  
  if (unitProducts.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-muted);">Belum ada menu.</div>';
    return;
  }
  
  unitProducts.forEach(p => {
    html += `
      <div class="order-card" style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-weight:700; font-size:16px;">${p.nama_produk}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">Satuan: ${p.satuan || '-'}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700; color:var(--primary-dark); margin-bottom:8px;">
            ${formatRp(p.harga)}
          </div>
          <button class="btn btn-outline" style="padding:4px 8px; font-size:11px;" onclick="openMenuModal('${p.product_id}')">Edit</button>
          <button class="btn btn-outline" style="padding:4px 8px; font-size:11px; border-color:var(--danger); color:var(--danger);" onclick="hapusMenu('${p.product_id}')">Hapus</button>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

let editingProductId = null;

function openMenuModal(productId = null) {
  editingProductId = productId;
  const title = document.querySelector('#modal-menu .modal-title');
  if (title) title.innerText = productId ? 'Edit Menu' : 'Tambah Menu Baru';
  
  if (productId) {
    const p = PRODUCTS.find(x => x.product_id === productId);
    document.getElementById('input-menu-nama').value = p ? p.nama_produk : '';
    document.getElementById('input-menu-harga').value = p ? p.harga : '';
    document.getElementById('input-menu-satuan').value = p ? (p.satuan || '') : '';
  } else {
    document.getElementById('input-menu-nama').value = '';
    document.getElementById('input-menu-harga').value = '';
    document.getElementById('input-menu-satuan').value = '';
  }
  document.getElementById('modal-menu').classList.remove('hide');
}

function closeMenuModal() {
  document.getElementById('modal-menu').classList.add('hide');
  editingProductId = null;
}

async function simpanMenu() {
  const nama = document.getElementById('input-menu-nama').value;
  const harga = parseInt(document.getElementById('input-menu-harga').value);
  const satuan = document.getElementById('input-menu-satuan').value;
  
  if (!nama || isNaN(harga)) {
    alert("Nama dan Harga wajib diisi (harga berupa angka)");
    return;
  }
  
  const btn = document.querySelector('#modal-menu .btn-primary');
  const originalBtnText = btn.innerHTML;
  btn.innerHTML = "Menyimpan...";
  btn.disabled = true;
  
  const productData = {
    product_id: editingProductId || (CURRENT_UNIT + Date.now()),
    seller_id: CURRENT_UNIT,
    nama_produk: nama,
    harga: harga,
    satuan: satuan
  };
  
  if (API_URL !== "GANTI_DENGAN_URL_WEB_APP_ANDA") {
    try {
      const action = editingProductId ? 'updateProduct' : 'saveProduct';
      await fetchAPI(action, productData);
      
      if (editingProductId) {
        const idx = PRODUCTS.findIndex(x => x.product_id === editingProductId);
        if (idx !== -1) PRODUCTS[idx] = productData;
      } else {
        PRODUCTS.push(productData);
      }
      
      renderMenu();
      closeMenuModal();
    } catch (e) {
      alert("Gagal menyimpan menu ke server");
    } finally {
      btn.innerHTML = originalBtnText;
      btn.disabled = false;
    }
  } else {
    if (editingProductId) {
      const idx = PRODUCTS.findIndex(x => x.product_id === editingProductId);
      if (idx !== -1) PRODUCTS[idx] = productData;
    } else {
      PRODUCTS.push(productData);
    }
    renderMenu();
    closeMenuModal();
    btn.innerHTML = originalBtnText;
    btn.disabled = false;
  }
}

async function hapusMenu(productId) {
  if (!confirm("Apakah Anda yakin ingin menghapus menu ini?")) return;
  
  if (API_URL !== "GANTI_DENGAN_URL_WEB_APP_ANDA") {
    try {
      await fetchAPI('deleteProduct', { product_id: productId });
      PRODUCTS = PRODUCTS.filter(p => p.product_id !== productId);
      renderMenu();
    } catch (e) {
      alert("Gagal menghapus menu di server");
    }
  } else {
    PRODUCTS = PRODUCTS.filter(p => p.product_id !== productId);
    renderMenu();
  }
}

// Modal Logic
function openOrderModal() {
  document.getElementById('modal-order').classList.remove('hide');
  
  // Set default values
  document.getElementById('input-unit').value = CURRENT_UNIT === 'all' ? 'A' : CURRENT_UNIT;
  document.getElementById('input-nama').value = '';
  document.getElementById('input-wa').value = '';
  document.getElementById('input-catatan').value = '';
  document.getElementById('input-tanggal').value = new Date().toISOString().split('T')[0];
  document.getElementById('input-bayar').value = 'Belum';
  
  document.getElementById('order-items-list').innerHTML = '';
  addOrderItem(); // Add one default row
}

function closeOrderModal() {
  document.getElementById('modal-order').classList.add('hide');
}

function addOrderItem() {
  const container = document.getElementById('order-items-list');
  const unit = document.getElementById('input-unit').value;
  
  const unitProducts = PRODUCTS.filter(p => p.seller_id === unit);
  const options = unitProducts.map(p => `<option value="${p.product_id}" data-harga="${p.harga}">${p.nama_produk} - ${formatRp(p.harga)}</option>`).join('');
  
  const row = document.createElement('div');
  row.className = 'item-row';
  row.innerHTML = `
    <select class="form-control item-select" style="flex:2" onchange="calculateLiveTotal()">${options}</select>
    <input type="number" class="form-control item-qty" style="flex:1" min="1" value="1" oninput="calculateLiveTotal()">
    <button class="btn btn-outline" onclick="this.parentElement.remove(); calculateLiveTotal();" style="padding:0 12px; color:#e74c3c; border-color:#e74c3c;">X</button>
  `;
  container.appendChild(row);
  calculateLiveTotal();
}

function calculateLiveTotal() {
  const itemRows = document.querySelectorAll('.item-row');
  let totalBiaya = 0;
  
  itemRows.forEach(row => {
    const select = row.querySelector('.item-select');
    const qty = parseInt(row.querySelector('.item-qty').value) || 0;
    const option = select.options[select.selectedIndex];
    if (option) {
      const harga = parseInt(option.dataset.harga);
      totalBiaya += (harga * qty);
    }
  });
  
  document.getElementById('live-total').textContent = `Total: ${formatRp(totalBiaya)}`;
}

document.getElementById('input-unit').addEventListener('change', () => {
  document.getElementById('order-items-list').innerHTML = '';
  addOrderItem();
});

async function simpanOrder() {
  const unit = document.getElementById('input-unit').value;
  const nama = document.getElementById('input-nama').value;
  const wa = document.getElementById('input-wa').value;
  const tgl = document.getElementById('input-tanggal').value;
  const bayar = document.getElementById('input-bayar').value;
  const catatan = document.getElementById('input-catatan').value;
  
  if (!nama || !tgl) {
    alert("Nama dan tanggal wajib diisi");
    return;
  }
  
  const itemRows = document.querySelectorAll('.item-row');
  let items = [];
  let totalBiaya = 0;
  
  itemRows.forEach(row => {
    const select = row.querySelector('.item-select');
    const qty = parseInt(row.querySelector('.item-qty').value) || 1;
    const option = select.options[select.selectedIndex];
    if (option) {
      const harga = parseInt(option.dataset.harga);
      const subtotal = harga * qty;
      totalBiaya += subtotal;
      items.push({
        product_id: select.value,
        nama_produk: option.text.split(' - ')[0],
        harga: harga,
        qty: qty,
        subtotal: subtotal
      });
    }
  });
  
  const orderData = {
    seller_id: unit,
    nama_pelanggan: nama,
    kontak_wa: wa,
    catatan: catatan,
    tanggal_ambil_kirim: tgl,
    status_bayar: bayar,
    total_biaya: totalBiaya,
    items: items
  };
  
  const btn = document.querySelector('.modal-footer .btn');
  btn.innerHTML = "Menyimpan...";
  btn.disabled = true;
  
  if (API_URL !== "GANTI_DENGAN_URL_WEB_APP_ANDA") {
    try {
      const res = await fetchAPI('saveOrder', orderData);
      orderData.order_id = res.order_id;
      orderData.status = 'Baru';
      orderData.tanggal_order = new Date().toISOString();
      ORDERS.unshift(orderData);
      
      closeOrderModal();
      renderOrders();
      updateStats();
    } catch (e) {
      alert("Gagal menyimpan order");
    }
  } else {
    // Mock save
    orderData.order_id = 'ORD-' + new Date().getTime();
    orderData.status = 'Baru';
    orderData.tanggal_order = new Date().toISOString();
    ORDERS.unshift(orderData);
    
    closeOrderModal();
    renderOrders();
    updateStats();
  }
  
  btn.innerHTML = "Simpan Order";
  btn.disabled = false;
}

function formatRp(angka) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
}