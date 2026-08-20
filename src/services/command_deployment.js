//---------------------------------------
// Services
//---------------------------------------
const { REST, Routes, SlashCommandBuilder, Collection } = require('discord.js');
const FileService = require('fs');
const Path = require('path');
const AsciiTable = require('ascii-table');

//---------------------------------------
// Constants
//---------------------------------------
const RESTAPI = new REST().setToken(process.env.TOKEN);
const CLIENT_ID = process.env.CLIENT_ID;

//---------------------------------------
// Private Methods
//---------------------------------------
function getCommandsFiles() {
    function getFiles(directory) {
        const FILES = FileService.readdirSync(directory, {
            withFileTypes: true
        });

        let commmandFiles = [];

        for (const FILE of FILES) {
            if (FILE.isDirectory()) {
                commmandFiles = [
                    ...commmandFiles,
                    ...getFiles(`${directory}/${FILE.name}`)
                ];
            } else if (FILE.name.endsWith('.js')) {
                commmandFiles.push(`${directory}/${FILE.name}`);
            }
        }

        return commmandFiles;
    }

    const COMMAND_FILES = [
        ...getFiles('./src/content/commands'),
        ...getFiles('./src/content/modules')
    ];

    return COMMAND_FILES;
}

function checkParameters(command, file, loggingTable) {
    if (!('type' in command)) { // Command has a type property (command, event, etc)
        return false;
    }

    if (command.type != 'command' && command.type != 'defaultcommand') { // Ensuring its is a command and not an event
        return false;
    }

    if (!(
        'data' in command && // Has valid command data?
        'execute' in command // Has a valid execute callback?
    )) {
        loggingTable.addRow(file, '❌ INVALID PARAMETERS')

        return false;
    }

    if ('isRestricted' in command) { // Has the isRestricted parameter?)
        if (command.isRestricted == true && !('restrictedServers' in command)) {
            loggingTable.addRow(file, '❌ RESTRICTED WITHOUT GUILD')

            return false;
        }
    }

    return true;
}

function deployCommands(client) {
    let commandFiles = getCommandsFiles();
    let globalCommandData = [];
    let guildCommandData = {};

    const COMMANDS_LOADED = new AsciiTable('Commands Registered'); // Logging Information

    for (const FILE of commandFiles) {
        const FILE_PATH = Path.resolve(FILE);
        const COMMAND = require(FILE_PATH);

        if (!checkParameters(COMMAND, FILE, COMMANDS_LOADED)) {
            continue;
        }

        if (COMMAND.isRestricted) {
            for (const GUILD_ID of COMMAND.restrictedServers) {
                if (!guildCommandData[GUILD_ID]) {
                    guildCommandData[GUILD_ID] = [];
                }

                guildCommandData[GUILD_ID].push(COMMAND.data.toJSON());

                COMMANDS_LOADED.addRow(COMMAND.data.name, `✅ [GUILD:${GUILD_ID}] SUCCESSFULL`);
            }
        } else {
            globalCommandData.push(COMMAND.data.toJSON());

            COMMANDS_LOADED.addRow(COMMAND.data.name, '✅ [GLOBAL] SUCCESSFULL');
        }
    }

    for (const GUILD_ID of Object.keys(guildCommandData)) {
        const COMMAND_DATA = guildCommandData[GUILD_ID];

        RESTAPI.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: COMMAND_DATA })
            // Adding the command ids to the command data and updating the entry in the commands collection
            .then((cmds) => {
                cmds.forEach((cmd) => {
                    const RAW_COMMAND = client.commands.get(cmd.name);

                    RAW_COMMAND.id = cmd.id;

                    client.commands.set(cmd.name, RAW_COMMAND);
                })
            })
            .catch(console.error);
    }

    if (globalCommandData.length > 0) {
        RESTAPI.put(Routes.applicationCommands(clientId), { body: globalCommandData })
            // Adding the command ids to the command data and updating the entry in the commands collection
            .then((cmds) => {
                cmds.forEach((cmd) => {
                    const RAW_COMMAND = client.commands.get(cmd.name);

                    RAW_COMMAND.id = cmd.id;

                    client.commands.set(cmd.name, RAW_COMMAND);
                })
            })
            .catch(console.error);
    }

    console.log(COMMANDS_LOADED.toString()); // Logging Information
}

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = async (client) => {
    // Updating client.commands with all valid commands, which is later updated to include command ids (when deploying commands)
    const COMMAND_FILES = getCommandsFiles();

    for (const FILE of COMMAND_FILES) {
        const COMMAND = require(Path.resolve(FILE));

        if (COMMAND.data !== undefined) {
            client.commands.set(COMMAND.data.toJSON().name, COMMAND);
        }
    }

    // Deploying all commands
    await deployCommands(client);
}