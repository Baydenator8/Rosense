const { EmbedBuilder, MessageFlags } = require('discord.js')

module.exports = async (interaction, message) => {
    const errorEmbed = new EmbedBuilder()
        .setDescription(`<:RosenseError:1507000806602313798> ${message}`)
        .setColor('Red')

    await interaction.reply({
        embeds: [errorEmbed],
        flags: MessageFlags.Ephemeral
    });
}