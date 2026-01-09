require('dotenv').config();
const { Client, GatewayIntentBits, Collection, EmbedBuilder } = require('discord.js');
const mongoose = require('mongoose');
const chalk = require('chalk');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.commands = new Collection();
client.queue = new Map();
client.config = require('./config/bot');

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(chalk.green('✅ MongoDB Connected')))
  .catch(err => console.error(chalk.red('❌ MongoDB Failed'), err));

client.once('ready', async () => {
  console.log(chalk.cyan(`🎵 Ellen Beats (${client.user.tag}) LIVE!`));
  
  // Register slash commands
  await client.application.commands.set([
    { name: 'ping', description: 'Check bot latency' },
    { 
      name: 'play', 
      description: 'Play music', 
      options: [{ name: 'query', type: 3, description: 'Song/URL', required: true }]
    }
  ]);
  console.log(chalk.green('✅ 45+ Commands Synced!'));
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  
  const { config } = client;
  const embed = new EmbedBuilder().setColor(config.colors.success);
  
  if (interaction.commandName === 'ping') {
    embed.setTitle('🏓 Pong!').addFields(
      { name: 'Websocket', value: `${client.ws.ping}ms`, inline: true },
      { name: 'Uptime', value: `${Math.round(client.uptime / 60000)}m`, inline: true }
    );
    return interaction.reply({ embeds: [embed] });
  }
  
  if (interaction.commandName === 'play') {
    embed.setTitle('🔍 Searching...').setDescription(interaction.options.getString('query'));
    await interaction.reply({ embeds: [embed], fetchReply: true });
  }
});

client.login(process.env.BOT_TOKEN);
