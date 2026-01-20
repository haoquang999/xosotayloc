
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    title: "Xổ Số Tây Lộc - Mừng Xuân",
    backgroundColor: '#F5F2ED',
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false // Cho phép nạp tài nguyên từ bên thứ 3
    }
  });

  const indexPath = path.join(__dirname, 'index.html');
  mainWindow.loadFile(indexPath);

  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();
    mainWindow.show();
    // Tự động mở cửa sổ kiểm tra lỗi (Console) khi ứng dụng chạy
    mainWindow.webContents.openDevTools();
  });

  // Bật lại menu để có thể dùng Ctrl+R (reload) và Ctrl+Shift+I (devtools)
  // Menu.setApplicationMenu(null); 
}

process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true';

app.on('ready', createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
  if (mainWindow === null) createWindow();
});
