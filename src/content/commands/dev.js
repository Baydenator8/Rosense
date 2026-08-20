//---------------------------------------
// Services
//---------------------------------------
const { SlashCommandBuilder, EmbedBuilder, ActivityType, MessageFlags } = require('discord.js')
const ErrorEmbed = require('../utils/error_embed')

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = {
    // Settings
    type: 'command',
    permission: 'maintainer',

    // Access (optional)
    isRestricted: true,
    restrictedServers: ['1401750027596202004'],

    // Data
    data: new SlashCommandBuilder()
        .setName('dev')
        .setDescription('Developer commands for Rosense maintainers.')
        .addSubcommand((command) =>
            command
                .setName('status')
                .setDescription('Overrides the status of the bot.')
                .addStringOption((option) =>
                    option
                        .setName('activity')
                        .setDescription('Leave empty to return to default. The activity to replace the current status with.')
                        .setMinLength(1)
                        .setMaxLength(100)
                        .setRequired(false)
                )
        )
        .addSubcommand((command) =>
            command
                .setName('reload')
                .setDescription('Reloads a specific command file.')
                .addStringOption((option) =>
                    option
                        .setName('command')
                        .setDescription('The command to reload.')
                        .setRequired(true)
                )
        )
        .addSubcommand((command) =>
            command
                .setName('lockdown')
                .setDescription('Toggles the lockdown of all application commands, typically for maintenance.')
        )
        // .addSubcommand((command) =>
        //     command
        //         .setName('deploy')
        //         .setDescription('Deploys or redeploys one or all application commands.')
        //         .addStringOption((option) =>
        //             option
        //                 .setName('file')
        //                 .setDescription('The command file to deploy.')
        //                 .setRequired(false)
        //         )
        // )
        // .addSubcommand((command) =>
        //     command
        //         .setName('delete')
        //         .setDescription('Deletes one or all application commands.')
        //         .addStringOption((option) =>
        //             option
        //                 .setName('command')
        //                 .setDescription('The command to delete.')
        //                 .setRequired(false)
        //         )
        // )
    ,

    // Callbacks
    async execute(client, interaction) {
        const subCommand = interaction.options.getSubcommand();

        if (subCommand == 'status') {
            const status = interaction.options.getString('activity')

            if (status) {
                client.runtimeSettings.set('customStatus', true);

                client.user.setActivity({
                    name: status,
                    type: ActivityType.Playing
                });

                const successEmbed = new EmbedBuilder()
                    .setTitle('Status Update')
                    .setDescription(`Successfully overrode the default status. To return to default, run the command again but leave the activity blank.`)
                    .setColor('Green')

                await interaction.reply({
                    embeds: [successEmbed],
                    flags: MessageFlags.Ephemeral
                });
            } else {
                client.runtimeSettings.set('customStatus', false);

                const successEmbed = new EmbedBuilder()
                    .setTitle('Status Update')
                    .setDescription(`Successfully returned the bot to its default status.`)
                    .setColor('Green')

                await interaction.reply({
                    embeds: [successEmbed],
                    flags: MessageFlags.Ephemeral
                });
            }
        }

        if (subCommand == 'reload') {
            const commandName = interaction.options.getString('command', true).toLowerCase();
            const command = client.commands.get(commandName);

            if (!command) {
                await ErrorEmbed(interaction, `There is no command with name "${commandName}".`);
                return;
            }

            delete require.cache[require.resolve(`./${command.data.name}.js`)];

            try {
                const commandId = command.id
                let newCommand = require(`./${command.data.name}.js`);

                newCommand.id = commandId
                client.commands.set(newCommand.data.name, newCommand);

                const successEmbed = new EmbedBuilder()
                    .setTitle('Command Reload')
                    .setDescription(`Successfully remove previous command cache and reloaded "${command.data.name}" .`)
                    .setColor('Green')

                await interaction.reply({
                    embeds: [successEmbed],
                    flags: MessageFlags.Ephemeral
                });
            } catch (error) {
                console.error(error);

                await ErrorEmbed(interaction, `There was an error while reloading command "${command.data.name}".`)
            }
        }

        if (subCommand == 'lockdown') {
            const currentState = client.runtimeSettings.get('lockdownMode');
            const newState = !currentState

            client.runtimeSettings.set('lockdownMode', newState);

            const successEmbed = new EmbedBuilder()
                .setTitle('Lockdown Mode')
                .setDescription(`Successfully toggled the command lockdown state to "${newState}" .`)
                .setColor('Green')

            await interaction.reply({
                embeds: [successEmbed],
                flags: MessageFlags.Ephemeral
            });
        }
    }
}