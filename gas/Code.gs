const SPREADSHEET_ID = "1u4sSJY7WEDQa9AC-hkgssy_Ru9lduPlJfiZgD4ZRHIs"; // Ganti dengan ID Spreadsheet Anda

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  let action = e.parameter.action;
  
  if (e.postData && e.postData.contents) {
    let payload = JSON.parse(e.postData.contents);
    action = payload.action || action;
    e.parameter = { ...e.parameter, ...payload };
  }
  
  try {
    if (action === "getOrders") {
      return response(getOrders(e.parameter.seller_id));
    } else if (action === "saveOrder") {
      return response(saveOrder(e.parameter));
    } else if (action === "updateOrderStatus") {
      return response(updateOrderStatus(e.parameter));
    } else if (action === "getProducts") {
      return response(getProducts());
    } else if (action === "saveProduct") {
      return response(saveProduct(e.parameter));
    } else if (action === "updateProduct") {
      return response(updateProduct(e.parameter));
    } else if (action === "deleteProduct") {
      return response(deleteProduct(e.parameter));
    } else {
      return response({ status: "error", message: "Action not found" }, 400);
    }
  } catch (error) {
    return response({ status: "error", message: error.toString() }, 500);
  }
}

function response(data, code = 200) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet(sheetName) {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
}

function getOrders(sellerId) {
  const sheet = getSheet("Orders");
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  let orders = [];
  
  for (let i = 1; i < data.length; i++) {
    let row = data[i];
    if (sellerId && row[1] !== sellerId) continue; // Index 1 is seller_id
    
    let order = {};
    for (let j = 0; j < headers.length; j++) {
      order[headers[j]] = row[j];
    }
    orders.push(order);
  }
  
  // Get Items
  const itemSheet = getSheet("Order_Items");
  const itemData = itemSheet.getDataRange().getValues();
  const itemHeaders = itemData[0];
  let itemsByOrder = {};
  
  for (let i = 1; i < itemData.length; i++) {
    let row = itemData[i];
    let orderId = row[0];
    
    let item = {};
    for (let j = 0; j < itemHeaders.length; j++) {
      item[itemHeaders[j]] = row[j];
    }
    
    if (!itemsByOrder[orderId]) itemsByOrder[orderId] = [];
    itemsByOrder[orderId].push(item);
  }
  
  orders.forEach(o => {
    o.items = itemsByOrder[o.order_id] || [];
  });
  
  return { status: "success", data: orders };
}

function getProducts() {
  const sheet = getSheet("Products");
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  let products = [];
  
  for (let i = 1; i < data.length; i++) {
    let row = data[i];
    let prod = {};
    for (let j = 0; j < headers.length; j++) {
      prod[headers[j]] = row[j];
    }
    products.push(prod);
  }
  return { status: "success", data: products };
}

function saveOrder(data) {
  const orderSheet = getSheet("Orders");
  const itemSheet = getSheet("Order_Items");
  
  const orderId = "ORD-" + new Date().getTime();
  
  orderSheet.appendRow([
    orderId,
    data.seller_id,
    data.nama_pelanggan,
    data.kontak_wa,
    new Date().toISOString(), // tanggal_order
    data.tanggal_ambil_kirim,
    "Baru", // status
    data.status_bayar || "Belum", // status_bayar
    data.jumlah_dibayar || 0,
    data.total_biaya || 0,
    data.catatan || ""
  ]);
  
  if (data.items && Array.isArray(data.items)) {
    data.items.forEach(item => {
      itemSheet.appendRow([
        orderId,
        item.product_id,
        item.nama_produk,
        item.harga,
        item.qty,
        item.subtotal
      ]);
    });
  }
  
  return { status: "success", order_id: orderId };
}

function saveProduct(data) {
  const sheet = getSheet("Products");
  sheet.appendRow([
    data.product_id,
    data.seller_id,
    data.nama_produk,
    data.harga,
    data.satuan || ''
  ]);
  
  return { status: "success", product_id: data.product_id };
}

function updateOrderStatus(data) {
  const sheet = getSheet("Orders");
  const values = sheet.getDataRange().getValues();
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === data.order_id) { // order_id is column A
      if (data.status) sheet.getRange(i + 1, 7).setValue(data.status); // Col G
      if (data.status_bayar) sheet.getRange(i + 1, 8).setValue(data.status_bayar); // Col H
      if (data.jumlah_dibayar !== undefined) sheet.getRange(i + 1, 9).setValue(data.jumlah_dibayar); // Col I
      
      return { status: "success" };
    }
  }
  return { status: "error", message: "Order not found" };
}

function updateProduct(data) {
  const sheet = getSheet("Products");
  const values = sheet.getDataRange().getValues();
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === data.product_id) { // product_id is column A
      if (data.nama_produk) sheet.getRange(i + 1, 3).setValue(data.nama_produk); // Col C
      if (data.harga) sheet.getRange(i + 1, 4).setValue(data.harga); // Col D
      if (data.satuan !== undefined) sheet.getRange(i + 1, 5).setValue(data.satuan); // Col E
      return { status: "success" };
    }
  }
  return { status: "error", message: "Product not found" };
}

function deleteProduct(data) {
  const sheet = getSheet("Products");
  const values = sheet.getDataRange().getValues();
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === data.product_id) { // product_id is column A
      sheet.deleteRow(i + 1);
      return { status: "success" };
    }
  }
  return { status: "error", message: "Product not found" };
}
