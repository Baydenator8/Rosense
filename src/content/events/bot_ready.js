//---------------------------------------
// Services
//---------------------------------------
const { ActivityType } = require('discord.js');
const AsciiTable = require('ascii-table');

//---------------------------------------
// Public Methods
//---------------------------------------
module.exports = {
    type: 'event',
    event: 'ClientReady',

    async executeOnce(client) {
        // Activity presence
        const STATUS_ARRAY = [
            {
                name: 'Playing with RaymondCostello',
                type: ActivityType.Playing
            },
            {
                name: 'Listening to /help',
                type: ActivityType.Listening
            },
            {
                name: 'Watching Roblox Accounts',
                type: ActivityType.Watching
            }
        ];

        client.user.setActivity(STATUS_ARRAY[1]);

        setInterval(() => {
            if (client.runtimeSettings.get('customStatus') != true) {
                const OPTION = Math.floor(Math.random() * STATUS_ARRAY.length);

                try {
                    client.user.setActivity(STATUS_ARRAY[OPTION]);
                } catch (error) {
                    console.error(error);
                }
            }
        }, 15000);
    }
}