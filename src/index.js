require('dotenv').config();
const { Collection, Client, GatewayIntentBits } = require('discord.js');

const CLIENT = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildPresences, GatewayIntentBits.MessageContent] });

CLIENT.commands = new Collection();
CLIENT.permissionGroups = new Collection();

CLIENT.runtimeSettings = new Collection(); // Mainly used for dev commands like custom status, no use for live users

const FILE_SERVICE = require('fs');
const UTILS = FILE_SERVICE.readdirSync('./src/services').filter(file => file.endsWith('.js'));

for (const FILE of UTILS) {
    require(`./services/${FILE}`)(CLIENT);
}

CLIENT.login(process.env.TOKEN);

/*
roblox commands:

/bc - badge count over time


*/