//---------------------------------------
// Services
//---------------------------------------
const { MessageFlags, EmbedBuilder } = require('discord.js')
const ErrorEmbed = require('../utils/error_embed')

//---------------------------------------
// Private Methods
//---------------------------------------
async function checkMaintenanceMode(client, interaction, command) {
    if (client.runtimeSettings.get('lockdownMode') == true) {
        if (client.permissionGroups.get('maintainer').execute(client, interaction)) { // Unfortunately 'maintainer' is hardcoded, but this
            return true;                                                              // allows any maintainers to stil run commands, assuming
        }                                                                             // they're using try catch blocks and using /dev reload

        if (command.data.name != 'dev') {
            ErrorEmbed(interaction, `You cannot run commands at this time. Check if the bot is under maintenance.`);

            return false;
        }
    }

    return true;
}

async function checkPermissions(client, interaction, command) {
    async function checkExtendedPermissions(PERMISSIONS) {
        if (PERMISSIONS.extends) {
            for (const GROUP of PERMISSIONS.extends) {
                const PERMISSIONS = client.permissionGroups.get(GROUP);

                if (!PERMISSIONS) {
                    continue;
                }

                const VALID_EXECUTOR = await PERMISSIONS.execute(client, interaction)

                if (VALID_EXECUTOR) {
                    return true;
                }
            }
        }

        return false;
    }
    
    if (command.permission) {
        const PERMISSIONS = client.permissionGroups.get(command.permission);

        if (!PERMISSIONS) {
            ErrorEmbed(interaction, `No permission group matching "${command.permission}" for command "${interaction.commandName}" was found.`);
            return false;
        }

        const VALID_EXECUTOR = await PERMISSIONS.execute(client, interaction)
        
        if (VALID_EXECUTOR == false) {
            if (checkExtendedPermissions(PERMISSIONS)) {
                return true;
            }

            ErrorEmbed(interaction, 'You lack the proper the proper permissions to execute this command.')
            return false;
        }
    }

    return true;
}

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = {
    type: 'event',
    event: 'InteractionCreate',

    async execute(client, interaction) {
        if (interaction.replied) {
            return;
        }

        try {
            if (interaction.isAutocomplete()) {
                const COMMAND = client.commands.get(interaction.commandName);

                if (!COMMAND) {
                    console.log(`No autocomplete matching "${interaction.commandName}" was found.`)
                    return;
                }

                COMMAND.autocomplete(client, interaction);
            }

            if (interaction.isChatInputCommand()) {
                const COMMAND = client.commands.get(interaction.commandName);

                if (!COMMAND) {
                    ErrorEmbed(interaction, `No command matching "${interaction.commandName}" was found.`)
                    return;
                }

                if (!(await checkPermissions(client, interaction, COMMAND))) {
                    return;
                }

                if (!(await checkMaintenanceMode(client, interaction, COMMAND))) { // Subjective, only used in this bot for testins
                    return;                                                        // Not every one of my bots will use this probably
                }

                COMMAND.execute(client, interaction);
            }
        } catch (error) {
            console.error(error);

            await interaction.reply({
                content: 'There was an error while executing this command!',
                ephemeral: true
            });
        }
    }
}