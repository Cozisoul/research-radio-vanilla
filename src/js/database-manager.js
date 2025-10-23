/*-----------------------------------------------------------*/
/*  DATABASE MANAGER - Handles real database persistence    */
/*-----------------------------------------------------------*/

class DatabaseManager {
  constructor() {
    this.databasePath = './Research-Radio/src/content/database.js';
    this.backupPath = './Research-Radio/src/content/database-backup.js';
  }

  // Create a backup of the current database
  async createBackup() {
    try {
      const response = await fetch(this.databasePath);
      const content = await response.text();
      
      // Save backup
      const backupBlob = new Blob([content], { type: 'text/javascript' });
      const backupUrl = URL.createObjectURL(backupBlob);
      
      const a = document.createElement('a');
      a.href = backupUrl;
      a.download = 'database-backup.js';
      a.click();
      
      URL.revokeObjectURL(backupUrl);
      console.log('✅ Database backup created');
      return true;
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
      return false;
    }
  }

  // Generate the database file content
  generateDatabaseContent(db) {
    return `export const db = {
  "issueZero": ${JSON.stringify(db.issueZero, null, 2)},
  "journalEntries": ${JSON.stringify(db.journalEntries, null, 2)},
  "projects": ${JSON.stringify(db.projects, null, 2)},
  "currentInput": ${JSON.stringify(db.currentInput, null, 2)}
};`;
  }

  // Save database to file using real API
  async saveDatabase(db) {
    try {
      // Try to use the PHP API first
      const response = await fetch('./admin-api.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: db })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Database saved successfully via API');
        return true;
      } else {
        console.warn('⚠️ API failed, falling back to download method');
        return await this.saveDatabaseFallback(db);
      }
    } catch (error) {
      console.warn('⚠️ API not available, using fallback method');
      return await this.saveDatabaseFallback(db);
    }
  }

  // Fallback method - download updated database file
  async saveDatabaseFallback(db) {
    try {
      // Create backup first
      await this.createBackup();
      
      // Generate new database content
      const newContent = this.generateDatabaseContent(db);
      
      // Download the updated database file
      const blob = new Blob([newContent], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = 'database.js';
      a.click();
      
      URL.revokeObjectURL(url);
      
      console.log('✅ Database saved successfully (download method)');
      return true;
    } catch (error) {
      console.error('❌ Failed to save database:', error);
      return false;
    }
  }

  // Load database from file
  async loadDatabase() {
    try {
      const response = await fetch(this.databasePath);
      const content = await response.text();
      
      // Extract the database object from the file
      const dbMatch = content.match(/export const db = ({[\s\S]*?});/);
      if (dbMatch) {
        const dbString = dbMatch[1];
        // Replace single quotes with double quotes for JSON parsing
        const jsonString = dbString.replace(/'/g, '"');
        const db = JSON.parse(jsonString);
        return db;
      }
      throw new Error('Could not parse database file');
    } catch (error) {
      console.error('❌ Failed to load database:', error);
      return null;
    }
  }

  // Update the in-memory database and save to file
  async updateDatabase(updates) {
    try {
      // Update the global db object
      Object.assign(window.db, updates);
      
      // Save to file
      const success = await this.saveDatabase(window.db);
      
      if (success) {
        // Update the main site display
        if (typeof renderJournalEntries === 'function') renderJournalEntries();
        if (typeof renderProjects === 'function') renderProjects();
        if (typeof renderCurrentInput === 'function') renderCurrentInput();
        if (typeof renderListening === 'function') renderListening();
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Failed to update database:', error);
      return false;
    }
  }
}

// Create global database manager instance
window.databaseManager = new DatabaseManager();

// DatabaseManager is already available globally via window.databaseManager
