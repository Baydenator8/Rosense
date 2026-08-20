//---------------------------------------
// Services
//---------------------------------------
const { SlashCommandBuilder, MessageFlags, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js')
const ErrorEmbed = require('../utils/error_embed')

//---------------------------------------
// Private Methods
//---------------------------------------
async function buttonCollector(client, reply) {
    const collector = await reply.createMessageComponentCollector();

    collector.on('collect', async (buttonInteraction) => {
        let title = '';
        let description = 'Use /help <command> to get more information on a specific command.\n';

        if (buttonInteraction.customId == 'generalCommands') {
            title = 'General';

            for (const command of client.commands.values()) {
                if (command.permission) {
                    if (command.permission == 'maintainer') {
                        continue;
                    }
                }
                
                description = description + `\n**</${command.data.name}:${command.id}>** - ${command.data.description}`
            }
        } else if (buttonInteraction.customId == 'maintainerCommands') {
            title = 'Maintainer';

            for (const command of client.commands.values()) {
                if (command.permission) {
                    if (command.permission == 'maintainer') {
                        description = description + `\n**</${command.data.name}:${command.id}>** - ${command.data.description}`
                    }
                }
            }
        }

        const embed = new EmbedBuilder()
            .setTitle(`${title} Commands`)
            .setDescription(description == 'Use /help <command> to get more information on a specific command.\n' ? 'No commands to display' : description)
            .setColor('Blue')
            .setFooter({ text: 'Powered by Rosense', iconURL: 'https://files.catbox.moe/uns5oa.jpg' })
            .setTimestamp();

        await buttonInteraction.reply({
            embeds: [embed],
            flags: MessageFlags.Ephemeral
        });
    })
}

async function commandHelp(interaction, command) {
    if (!command) {
        ErrorEmbed(interaction, 'No command by that name was found.');

        return;
    }

    let helpEmbed = new EmbedBuilder()
        .setTitle('Rosense Help Menu')
        .setDescription(`**</${command.data.name}:${command.id}>**\n${command.data.description}`)
        .setColor('Blue')
        .setFooter({ text: 'Powered by Rosense', iconURL: 'https://files.catbox.moe/uns5oa.jpg' })
        .setTimestamp();

    for (const option of command.data.options) {
        if (!option.type) {
            helpEmbed = EmbedBuilder.from(helpEmbed)
                .setDescription(`Commands associated with **</${command.data.name}:${command.id}>**.`)
                .addFields({ name: `**/${command.data.name} ${option.name}**`, value: `${option.description}` });
        }
    }

    interaction.reply({
        embeds: [helpEmbed],
        flags: MessageFlags.Ephemeral
    });
}

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = {
    // Settings
    type: 'command',

    // Access (optional)
    isRestricted: true,
    restrictedServers: ['1401750027596202004'],

    // Data
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('View the help menu for Rosense.')
        .addStringOption((option) =>
            option
                .setName('command')
                .setDescription('Command to search for.')
                .setAutocomplete(true)
                .setRequired(false)
        ),

    // Callbacks
    async autocomplete(client, interaction) {
        const choices = [];
        for (const command of client.commands.keys()) {
            choices.push(command)
        }

        const focusedValue = interaction.options.getFocused();
        const filtered = choices.filter((choice) => choice.startsWith(focusedValue));

        await interaction.respond(filtered.map((choice) => ({ name: choice, value: choice })));
    },

    async execute(client, interaction) {

        const option = interaction.options.getString('command');

        if (option) {
            const command = client.commands.get(option)

            await commandHelp(interaction, command)
        } else {
            const defaultMenuEmbed = new EmbedBuilder()
                .setTitle('Overview')
                .setDescription('Rosense is a leading edge bot designed to detect alt accounts and suspicous individuals across Roblox and Discord.\n')
                .setColor('Blue')
                .addFields({ name: ' ', value: '> ``/help <command>`` - Shows information about a command\n> ``/permissions`` - Configures permissions for this server' })
                .addFields({ name: ' ', value: '> **Feel free to join Rosense\'s maintainer server for support:**\n> <:RosenseLink:1507230784053051402> Discord Server: https://discord.gg/ZQhYg24Pp8\n> <:RosenseLink:1507230784053051402> Website: soon.tm' })
                .addFields({ name: ' ', value: '> **Lists of all available commands:**\n> <:RosenseCommand:1507229213537861792> General Commands - Commands for default users\n> <:RosenseCommand:1507229213537861792> Maintainer Commands - Commands used for bot maintenance' })

            const generalButton = new ButtonBuilder()
                .setCustomId('generalCommands')
                .setLabel('General Commands')
                .setStyle(ButtonStyle.Primary)

            const maintainerButton = new ButtonBuilder()
                .setCustomId('maintainerCommands')
                .setLabel('Maintainer Commands')
                .setStyle(ButtonStyle.Secondary)

            const buttonRow = new ActionRowBuilder()
                .addComponents(generalButton, maintainerButton)

            const reply = await interaction.reply({
                embeds: [defaultMenuEmbed],
                components: [buttonRow],
                flags: MessageFlags.Ephemeral
            });

            await buttonCollector(client, reply)
        }
    }
}