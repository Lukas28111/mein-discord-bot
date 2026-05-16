console.log("Bot startet...");

require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionsBitField
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMembers
  ]
});

// ---------------- READY + SLASH COMMAND ----------------

client.once('ready', async () => {
  console.log(`${client.user.tag} ist online!`);

  const commands = [
    new SlashCommandBuilder()
      .setName('announcement')
      .setDescription('Erstellt eine Ankündigung')
      .addStringOption(option =>
        option.setName('text')
          .setDescription('Die Nachricht')
          .setRequired(true)
      )
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

  try {
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands }
    );

    console.log('Slash Command /announcement geladen!');
  } catch (err) {
    console.log(err);
  }
});

// ---------------- SLASH COMMANDS ----------------

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // /announcement
  if (interaction.commandName === 'announcement') {

    // Nur Administratoren dürfen den Command benutzen
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({
        content: 'Keine Rechte!',
        ephemeral: true
      });
    }

    const text = interaction.options.getString('text');

    // Embed für die Ankündigung
    const embed = new EmbedBuilder()
      .setTitle('Ankündigung')
      .setDescription(text)
      .setColor(0x00AEFF)
      .setFooter({ text: `Von ${interaction.user.tag}` })
      .setTimestamp();

    // Direkt in den Channel senden (KEIN Reply)
    await interaction.channel.send({
      embeds: [embed]
    });

    // Nur Bestätigung an den Admin
    await interaction.reply({
      content: 'Ankündigung gesendet!',
      ephemeral: true
    });
  }
});

// ---------------- FUN COMMANDS ----------------

client.on('messageCreate', async message => {
  if (message.author.bot) return;

  // Wenn der Bot erwähnt wird
  if (message.mentions.users.has(client.user.id)) {
    return message.channel.send(`👋 Hallo <@${message.author.id}>`);
  }

  // !ping
  if (message.content === '!ping') {
    return message.channel.send(`🏓 Pong! <@${message.author.id}>`);
  }

  // !hallo
  if (message.content === '!hallo') {
    return message.channel.send(`👋 Hallo <@${message.author.id}>`);
  }

  // !witz
  if (message.content === '!witz') {
    const witze = [
      '😂 Warum können Geister nicht lügen?',
      '🤣 Ich bin im Energiesparmodus.',
      '😂 Mein PC denkt noch nach...'
    ];

    const random = witze[Math.floor(Math.random() * witze.length)];
    return message.channel.send(`${random} <@${message.author.id}>`);
  }

  // !random-rezept
  if (message.content === '!random-rezept') {
    const rezepte = [
      '🍕 Pizza: Teig + Sauce + Käse',
      '🍔 Burger: Brötchen + Fleisch + Salat',
      '🍝 Pasta: Nudeln + Sauce'
    ];

    const random = rezepte[Math.floor(Math.random() * rezepte.length)];
    return message.channel.send(`📖 ${random}\n<@${message.author.id}>`);
  }

  // !meme
  if (message.content === '!meme') {
    try {
      const res = await fetch('https://meme-api.com/gimme/dankmemes');
      const data = await res.json();

      const msg = await message.channel.send({
        content: `🔥 **${data.title}**\n<@${message.author.id}>`,
        files: [data.url]
      });

      await msg.react('👍');
      await msg.react('👎');

    } catch (err) {
      console.log(err);
      message.channel.send(`❌ Meme konnte nicht geladen werden <@${message.author.id}>`);
    }
  }
});

// ---------------- LOGIN ----------------

client.login(process.env.TOKEN);