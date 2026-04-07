require("dotenv").config();
const fs = require("fs");
const path = require("path");
const {
  Client,
  GatewayIntentBits,
  Partials,
  Collection,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel],
});

const prefix = "!";
client.commands = new Collection();
client.buttons = new Collection();

// Load commands
const commandsPath = path.join(__dirname, "Commands");
if (fs.existsSync(commandsPath)) {
  const commandFolders = fs.readdirSync(commandsPath);

  for (const folder of commandFolders) {
    const folderPath = path.join(commandsPath, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;

    const commandFiles = fs
      .readdirSync(folderPath)
      .filter((file) => file.endsWith(".js"));

    for (const file of commandFiles) {
      const filePath = path.join(folderPath, file);
      const command = require(filePath);

      if (command.name && typeof command.execute === "function") {
        client.commands.set(command.name, command);
        console.log(`Loaded command: ${command.name}`);
      }
    }
  }
}

// Load buttons
const buttonsPath = path.join(__dirname, "Buttons");
if (fs.existsSync(buttonsPath)) {
  const buttonFiles = fs
    .readdirSync(buttonsPath)
    .filter((file) => file.endsWith(".js"));

  for (const file of buttonFiles) {
    const filePath = path.join(buttonsPath, file);
    const button = require(filePath);

    if (button.customID && typeof button.execute === "function") {
      client.buttons.set(button.customID, button);
      console.log(`Loaded button: ${button.customID}`);
    }
  }
}

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Prefix command handler
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/\s+/);
  const commandName = args.shift()?.toLowerCase();

  if (!commandName) return;

  const command = client.commands.get(commandName);
  if (!command) return;

  // Role check
  if (Array.isArray(command.roles) && command.roles.length > 0) {
    const validRoles = command.roles.filter(Boolean);

    if (validRoles.length > 0) {
      const hasRole = validRoles.some((roleId) =>
        message.member.roles.cache.has(roleId)
      );

      if (!hasRole) {
        return message.reply("You do not have permission to use this command.");
      }
    }
  }

  try {
    await command.execute(message, client, args);
  } catch (error) {
    console.error(`Error running command "${commandName}":`, error);
    await message.reply("There was an error running that command.");
  }
});

// Button handler
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  const button = client.buttons.get(interaction.customId);
  if (!button) return;

  try {
    await button.execute(interaction, client);
  } catch (error) {
    console.error(`Error running button "${interaction.customId}":`, error);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "There was an error while processing that button.",
        ephemeral: true,
      });
    }
  }
});

if (!process.env.TOKEN) {
  console.error("Missing TOKEN in environment variables.");
  process.exit(1);
}

client.login(process.env.TOKEN);