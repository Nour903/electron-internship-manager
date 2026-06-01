const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Auth
  registerUser: (data) => ipcRenderer.invoke('register-user', data),
  loginUser: (data) => ipcRenderer.invoke('login-user', data),
  
  // Interns
  addIntern: (data) => ipcRenderer.invoke('add-intern', data),
  getInterns: (email) => ipcRenderer.invoke('get-interns', email),
  getInternById: (id) => ipcRenderer.invoke('get-intern-by-id', id),
  deleteIntern: (id) => ipcRenderer.invoke('delete-intern', id),
  getAssetPath: (filename) => ipcRenderer.invoke('get-asset-path', filename),
  
  // PDF
  fillPdf: (data) => ipcRenderer.invoke('fill-pdf', data),
  
  // Shell
  shell: {
    openPath: (path) => ipcRenderer.invoke('open-file', path)
  }
});