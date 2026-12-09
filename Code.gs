/**
 * Google Apps Script - Backend Sistem Manajemen & Laporan Kas Paroki Roh Kudus
 * Mendukung Multi-Unit (Wilayah Rohani & Kelompok Kategorial), Manajemen User Master Admin,
 * dan Sinkronisasi Otomatis ke Google Spreadsheet & GitHub.
 */

const SHEET_TRANSAKSI = 'Transaksi';
const SHEET_USERS = 'Users';
const SHEET_CONFIG = 'Config';

function getOrCreateSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  let txSheet = ss.getSheetByName(SHEET_TRANSAKSI);
  if (!txSheet) {
    txSheet = ss.insertSheet(SHEET_TRANSAKSI);
    txSheet.appendRow([
      'ID', 'Unit_ID', 'Nama_Unit', 'Tanggal', 'Kategori', 'Jenis', 'Uang_Masuk', 'Uang_Keluar', 'Catatan', 'Updated_At'
    ]);
    txSheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#e2e8f0');
  }

  let userSheet = ss.getSheetByName(SHEET_USERS);
  if (!userSheet) {
    userSheet = ss.insertSheet(SHEET_USERS);
    userSheet.appendRow([
      'Unit_ID', 'Nama_Unit', 'Username', 'Password', 'Role', 'Updated_At'
    ]);
    userSheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#e2e8f0');
  }

  let cfgSheet = ss.getSheetByName(SHEET_CONFIG);
  if (!cfgSheet) {
    cfgSheet = ss.insertSheet(SHEET_CONFIG);
    cfgSheet.appendRow(['Key', 'Value']);
    cfgSheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#e2e8f0');
  }

  return { txSheet, userSheet, cfgSheet };
}

function doGet(e) {
  try {
    const { txSheet, userSheet, cfgSheet } = getOrCreateSheets();
    
    const txValues = txSheet.getDataRange().getValues();
    const transactions = [];
    for (let i = 1; i < txValues.length; i++) {
      const r = txValues[i];
      if (!r[0] && !r[1]) continue;
      transactions.push({
        id: String(r[0]),
        unitId: String(r[1]),
        namaUnit: String(r[2]),
        tanggal: formatDateValue(r[3]),
        kategori: String(r[4]),
        jenis: String(r[5]),
        uangMasuk: Number(r[6]) || 0,
        uangKeluar: Number(r[7]) || 0,
        catatan: String(r[8] || ''),
        updatedAt: String(r[9] || '')
      });
    }

    const userValues = userSheet.getDataRange().getValues();
    const users = [];
    for (let i = 1; i < userValues.length; i++) {
      const r = userValues[i];
      if (!r[0] || !r[2]) continue;
      users.push({
        id: String(r[0]),
        nama: String(r[1]),
        user: String(r[2]),
        password: String(r[3]),
        role: String(r[4] || 'user')
      });
    }

    const cfgValues = cfgSheet.getDataRange().getValues();
    const config = {};
    for (let i = 1; i < cfgValues.length; i++) {
      if (cfgValues[i][0]) {
        config[String(cfgValues[i][0])] = String(cfgValues[i][1] || '');
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      transactions: transactions,
      users: users,
      config: config
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const { txSheet, userSheet, cfgSheet } = getOrCreateSheets();
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action || 'addTransaction';
    const now = new Date().toISOString();

    if (action === 'addTransaction') {
      const tx = payload.data;
      txSheet.appendRow([
        String(tx.id),
        String(tx.unitId),
        String(tx.namaUnit),
        String(tx.tanggal),
        String(tx.kategori),
        String(tx.jenis),
        Number(tx.uangMasuk) || 0,
        Number(tx.uangKeluar) || 0,
        String(tx.catatan || ''),
        now
      ]);
    } 
    else if (action === 'updateTransaction') {
      const tx = payload.data;
      const rows = txSheet.getDataRange().getValues();
      let found = false;
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === String(tx.id)) {
          txSheet.getRange(i + 1, 1, 1, 10).setValues([[
            String(tx.id),
            String(tx.unitId),
            String(tx.namaUnit),
            String(tx.tanggal),
            String(tx.kategori),
            String(tx.jenis),
            Number(tx.uangMasuk) || 0,
            Number(tx.uangKeluar) || 0,
            String(tx.catatan || ''),
            now
          ]]);
          found = true;
          break;
        }
      }
      if (!found) {
        txSheet.appendRow([
          String(tx.id), String(tx.unitId), String(tx.namaUnit), String(tx.tanggal),
          String(tx.kategori), String(tx.jenis), Number(tx.uangMasuk) || 0,
          Number(tx.uangKeluar) || 0, String(tx.catatan || ''), now
        ]);
      }
    } 
    else if (action === 'deleteTransaction') {
      const txId = String(payload.id);
      const rows = txSheet.getDataRange().getValues();
      for (let i = rows.length - 1; i >= 1; i--) {
        if (String(rows[i][0]) === txId) {
          txSheet.deleteRow(i + 1);
          break;
        }
      }
    } 
    else if (action === 'syncUsers') {
      const accounts = payload.accounts || [];
      if (userSheet.getLastRow() > 1) {
        userSheet.getRange(2, 1, userSheet.getLastRow() - 1, 6).clearContent();
      }
      if (accounts.length > 0) {
        const rowsToWrite = accounts.map(acc => [
          String(acc.id),
          String(acc.nama),
          String(acc.user),
          String(acc.password),
          String(acc.role || 'user'),
          now
        ]);
        userSheet.getRange(2, 1, rowsToWrite.length, 6).setValues(rowsToWrite);
      }
      if (payload.renamedUnit && payload.renamedUnit.unitId) {
        const txRows = txSheet.getDataRange().getValues();
        for (let i = 1; i < txRows.length; i++) {
          if (String(txRows[i][1]) === String(payload.renamedUnit.unitId)) {
            txSheet.getRange(i + 1, 3).setValue(String(payload.renamedUnit.nama));
          }
        }
      }
    }
    else if (action === 'saveConfig') {
      const cfg = payload.config || {};
      if (cfgSheet.getLastRow() > 1) {
        cfgSheet.getRange(2, 1, cfgSheet.getLastRow() - 1, 2).clearContent();
      }
      const entries = Object.entries(cfg);
      if (entries.length > 0) {
        cfgSheet.getRange(2, 1, entries.length, 2).setValues(entries);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      action: action
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function formatDateValue(val) {
  if (!val) return '';
  if (val instanceof Date) {
    const yyyy = val.getFullYear();
    const mm = String(val.getMonth() + 1).padStart(2, '0');
    const dd = String(val.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  return String(val).substring(0, 10);
}
