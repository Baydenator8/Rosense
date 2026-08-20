//---------------------------------------
// Services
//---------------------------------------
const FileService = require('fs');
const Path = require('path');
const AsciiTable = require('ascii-table');

//---------------------------------------
// Private Methods
//---------------------------------------
function getPermissionFiles() {
    function getFiles(directory) {
        const FILES = FileService.readdirSync(directory, {
            withFileTypes: true
        });

        let permissionFiles = [];

        for (const FILE of FILES) {
            if (FILE.isDirectory()) {
                permissionFiles = [
                    ...permissionFiles,
                    ...getFiles(`${directory}/${FILE.name}`)
                ];
            } else if (FILE.name.endsWith('.js')) {
                permissionFiles.push(`${directory}/${FILE.name}`);
            }
        }

        return permissionFiles;
    }

    const PERMISSION_FILES = getFiles('./src/services/permissionGroups');

    return PERMISSION_FILES;
}

function checkParameters(permission, file, loggingTable) {
    if (!('group' in permission && 'execute' in permission)) {
        loggingTable.addRow(file, '❌ INVALID PARAMETERS');

        return false;
    }

    return true;
}

function connectPermissions(client) {
    const PERMISSION_FILES = getPermissionFiles();

    const PERMISSIONS_LOADED = new AsciiTable('Permissions Loaded'); // Loggin information

    for (const FILE of PERMISSION_FILES) {
        const FILE_PATH = Path.resolve(FILE);
        const PERMISSION = require(FILE_PATH);

        if (!checkParameters(PERMISSION, FILE, PERMISSIONS_LOADED)) {
            continue;
        }

        client.permissionGroups.set(PERMISSION.group, PERMISSION);

        
        PERMISSIONS_LOADED.addRow(PERMISSION.group, '✅ SUCCESSFULL');
    }

    console.log(PERMISSIONS_LOADED.toString()); // Loggin information
}

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = async (client) => {
    // Connect permissions
    await connectPermissions(client)
}