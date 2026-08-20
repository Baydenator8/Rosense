//---------------------------------------
// Services
//---------------------------------------
const { Events } = require('discord.js');
const FileService = require('fs');
const Path = require('path');
const AsciiTable = require('ascii-table');

//---------------------------------------
// Private Methods
//---------------------------------------
function getEventFiles() {
    function getFiles(directory) {
        const FILES = FileService.readdirSync(directory, {
            withFileTypes: true
        });

        let eventFiles = [];

        for (const FILE of FILES) {
            if (FILE.isDirectory()) {
                eventFiles = [
                    ...eventFiles,
                    ...getFiles(`${directory}/${FILE.name}`)
                ];
            } else if (FILE.name.endsWith('.js')) {
                eventFiles.push(`${directory}/${FILE.name}`);
            }
        }

        return eventFiles;
    }

    const EVENT_FILES = [
        ...getFiles('./src/content/events'),
        ...getFiles('./src/content/modules')
    ];

    return EVENT_FILES;
}

function checkParameters(event, file, loggingTable) {
    if (!('type' in event)) { // Event has a type property (command, event, etc)
        return false;
    }

    if (event.type != 'event') { // Ensuring its is a event and not an command
        return false;
    }

    if (!('event' in event)) {
        loggingTable.addRow(file, '❌ INVALID PARAMETERS')

        return false;
    }

    if (!(Events[event.event])) {
        loggingTable.addRow(file, '❌ INVALID EVENT')

        return false;
    }

    return true;
}

function registerEvents(client) {
    const EVENT_FILES = getEventFiles();

    const EVENTS_LOADED = new AsciiTable('Events Connected'); // Loggin information

    for (const FILE of EVENT_FILES) {
        const FILE_PATH = Path.resolve(FILE);
        const EVENT = require(FILE_PATH);

        if (!checkParameters(EVENT, FILE, EVENTS_LOADED)) {
            continue;
        }

        if (EVENT.executeOnce) {
            client.once(Events[EVENT.event], (...args) => EVENT.executeOnce(client, ...args));
        } else {
            client.on(Events[EVENT.event], (...args) => EVENT.execute(client, ...args));
        }


        EVENTS_LOADED.addRow(EVENT.event, '✅ SUCCESSFULL');
    }

    console.log(EVENTS_LOADED.toString());  // Loggin information
}

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = async (client) => {
    // Register all events
    await registerEvents(client);
}