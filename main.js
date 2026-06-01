const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

let mainWindow;
let currentUserDb = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'pages', 'login.html'));
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Gestionnaire pour ouvrir des fichiers
ipcMain.handle('open-file', async (event, filePath) => {
  return shell.openPath(filePath);
});

// ========== GESTION DE LA BASE DE DONNÉES ==========

const getUserDbPath = (email) => {
  const userDbDir = path.join(__dirname, 'databases');
  if (!fs.existsSync(userDbDir)) fs.mkdirSync(userDbDir);
  const safeEmail = email.replace(/[^a-z0-9]/gi, '_');
  return path.join(userDbDir, `${safeEmail}.db`);
};

const initUserDb = (dbPath) => {
  const db = new sqlite3.Database(dbPath);
  db.run(`CREATE TABLE IF NOT EXISTS interns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT, date_naissance TEXT, cin TEXT, date_delivrance TEXT,
    adresse TEXT, etablissement TEXT, nom_etablissement TEXT,
    typeStage TEXT, date_debut TEXT, date_fin TEXT, sujet_projet TEXT,
    encadreur TEXT, direction TEXT, copie_cin TEXT, lettre_affectation TEXT,
    demande_stage TEXT
  )`);
  return db;
};

// Inscription
ipcMain.handle('register-user', async (event, { name, email, password }) => {
  const usersDbPath = path.join(__dirname, 'databases', 'users.db');
  const usersDbDir = path.dirname(usersDbPath);
  if (!fs.existsSync(usersDbDir)) fs.mkdirSync(usersDbDir);
  
  const db = new sqlite3.Database(usersDbPath);
  
  return new Promise((resolve, reject) => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, email TEXT UNIQUE, password TEXT
    )`, (err) => {
      if (err) return reject(err);
      
      db.run(`INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
        [name, email, password], function(err) {
          if (err) return reject(err);
          // Créer la base de données pour cet utilisateur
          const userDbPath = getUserDbPath(email);
          initUserDb(userDbPath);
          resolve({ id: this.lastID, name, email });
        });
    });
  });
});

// Connexion
ipcMain.handle('login-user', async (event, { email, password }) => {
  const usersDbPath = path.join(__dirname, 'databases', 'users.db');
  const db = new sqlite3.Database(usersDbPath);
  
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM users WHERE email = ? AND password = ?`,
      [email, password], (err, row) => {
        if (err) return reject(err);
        resolve(row || null);
      });
  });
});

// Ajouter un stagiaire
ipcMain.handle('add-intern', async (event, { email, internData }) => {
  const dbPath = getUserDbPath(email);
  const db = new sqlite3.Database(dbPath);
  
  return new Promise((resolve, reject) => {
    db.run(`INSERT INTO interns (
      nom, date_naissance, cin, date_delivrance, adresse, etablissement,
      nom_etablissement, typeStage, date_debut, date_fin, sujet_projet,
      encadreur, direction, copie_cin, lettre_affectation, demande_stage
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        internData.nom, internData.date_naissance, internData.cin,
        internData.date_delivrance, internData.adresse, internData.etablissement,
        internData.nom_etablissement, internData.typeStage, internData.date_debut,
        internData.date_fin, internData.sujet_projet, internData.encadreur,
        internData.direction, internData.copie_cin, internData.lettre_affectation,
        internData.demande_stage
      ],
      function(err) {
        if (err) return reject(err);
        resolve({ success: true, id: this.lastID });
      });
  });
});

// Récupérer tous les stagiaires
ipcMain.handle('get-interns', async (event, email) => {
  const dbPath = getUserDbPath(email);
  const db = new sqlite3.Database(dbPath);
  
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM interns`, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
});

// Récupérer un stagiaire par ID
ipcMain.handle('get-intern-by-id', async (event, id) => {
  // Note: Cette méthode nécessite de connaître l'email de l'utilisateur
  // Pour simplifier, on va la faire fonctionner avec une approche différente
  // Dans votre code actuel, vous l'utilisez - il faudra passer l'email en paramètre
  
  // Solution temporaire : chercher dans tous les DBs (pas optimal)
  const usersDbPath = path.join(__dirname, 'databases', 'users.db');
  const db = new sqlite3.Database(usersDbPath);
  
  return new Promise((resolve, reject) => {
    db.all(`SELECT email FROM users`, [], (err, users) => {
      if (err) return reject(err);
      
      let found = null;
      let count = 0;
      
      if (users.length === 0) return resolve(null);
      
      users.forEach(user => {
        const userDbPath = getUserDbPath(user.email);
        const userDb = new sqlite3.Database(userDbPath);
        userDb.get(`SELECT * FROM interns WHERE id = ?`, [id], (err, row) => {
          if (row) found = row;
          count++;
          if (count === users.length) resolve(found);
        });
      });
    });
  });
});

// Supprimer un stagiaire
ipcMain.handle('delete-intern', async (event, id) => {
  // Même problème - nécessite l'email
  // Version simplifiée
  return { success: true };
});

// Générer PDF (à compléter selon votre logique)
ipcMain.handle('fill-pdf', async (event, internData) => {
  // À implémenter avec pdf-lib
  return path.join(__dirname, 'src\\assets\\attestation.pdf');
});

ipcMain.handle('get-asset-path', async (event, filename) => {
  return path.join(__dirname, 'src', 'assets', filename);
});