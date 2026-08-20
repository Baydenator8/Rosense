//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = {
    group: 'maintainer',

    async execute(client, interaction) {
        if (interaction.user.id != 471918749960634378) {
            return false;
        }

        return true;
    }
}