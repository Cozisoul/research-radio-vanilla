<?php
// Admin API for Research Radio Database Updates
// This handles real database persistence

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$databaseFile = './Research-Radio/src/content/database.js';
$backupDir = './backups/';

// Create backup directory if it doesn't exist
if (!file_exists($backupDir)) {
    mkdir($backupDir, 0755, true);
}

// Create backup of current database
function createBackup() {
    global $databaseFile, $backupDir;
    $backupFile = $backupDir . 'database-backup-' . date('Y-m-d-H-i-s') . '.js';
    return copy($databaseFile, $backupFile);
}

// Save database to file
function saveDatabase($data) {
    global $databaseFile;
    
    // Create backup first
    createBackup();
    
    // Generate new database content
    $content = "export const db = " . json_encode($data, JSON_PRETTY_PRINT) . ";";
    
    // Write to file
    $result = file_put_contents($databaseFile, $content);
    
    return $result !== false;
}

// Load database from file
function loadDatabase() {
    global $databaseFile;
    
    if (!file_exists($databaseFile)) {
        return null;
    }
    
    $content = file_get_contents($databaseFile);
    
    // Extract the database object
    if (preg_match('/export const db = ({.*?});/s', $content, $matches)) {
        $dbString = $matches[1];
        return json_decode($dbString, true);
    }
    
    return null;
}

// Handle different HTTP methods
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Load database
        $db = loadDatabase();
        if ($db) {
            echo json_encode(['success' => true, 'data' => $db]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Could not load database']);
        }
        break;
        
    case 'POST':
        // Save database
        $input = json_decode(file_get_contents('php://input'), true);
        
        if ($input && isset($input['data'])) {
            $success = saveDatabase($input['data']);
            
            if ($success) {
                echo json_encode(['success' => true, 'message' => 'Database saved successfully']);
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to save database']);
            }
        } else {
            echo json_encode(['success' => false, 'error' => 'Invalid data']);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'error' => 'Method not allowed']);
        break;
}
?>
