
const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ 
    intents:[
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
    ] });



client.once('ready', () => {
    console.log('Ready!');
});

client.login('MTQ5MTA5NDgwODQ2OTQzODU2NA.G_a1lD.j7OE5aj86M_LUEPzGMwvbPSuqv77RG27oPHp-A');