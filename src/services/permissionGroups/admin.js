//---------------------------------------
// Services
//---------------------------------------
const { PermissionsBitField } = require('discord.js')

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = {
    group: 'admin',
    extends: ['maintainer'],

    async execute(client, interaction) {
        if (!interaction.memberPermissions.has(PermissionsBitField.Flags.Administrator)) {
            return false;
        }

        return true;
    }
}