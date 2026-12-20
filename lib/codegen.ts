import {
  CATEGORIES,
  CATEGORY_ORDER,
  CATEGORY_PERMISSIONS,
  PERMISSION_VALUES,
  STYLES,
  isCategoryKey,
} from './catalog';
import { buildEmbed, buildFeatures, buildLogo, slugify } from './generator';
import type {
  BotEmbed,
  BotSpec,
  BuildInput,
  CategoryKey,
  ChecklistSection,
  CommandMeta,
  EventMeta,
  Lang,
} from './types';

/* ============ helpers ============ */

const t = (lang: Lang, es: string, en: string) => (lang === 'es' ? es : en);
/** Literal de JS seguro (JSON.stringify) */
const q = (s: string) => JSON.stringify(s);
const hexInt = (hex: string) => `0x${hex.replace('#', '').toUpperCase()}`;

interface EmitCtx {
  lang: Lang;
  name: string;
  tagline: string;
  colorInt: string;
  categories: CategoryKey[];
  commands: CommandMeta[];
}

/* ============ emisores de comandos ============ */

function emitUtilidad(ctx: EmitCtx): string {
  const { lang, name, colorInt } = ctx;
  const labels: Record<string, string> = {};
  for (const c of CATEGORY_ORDER) labels[c] = CATEGORIES[c].label[lang];

  const d = {
    ping: t(lang, 'Comprueba la latencia del bot', 'Check the bot latency'),
    info: t(lang, 'Información del bot: uptime y servidores', 'Bot info: uptime and servers'),
    avatar: t(lang, 'Muestra el avatar de un usuario', "Show a user's avatar"),
    usuario: t(lang, 'Usuario (opcional)', 'User (optional)'),
    serverinfo: t(lang, 'Información del servidor', 'Server information'),
    userinfo: t(lang, 'Información de un miembro', 'Member information'),
    ayuda: t(lang, 'Lista todos los comandos disponibles', 'List all available commands'),
    calculando: t(lang, '🏓 Calculando…', '🏓 Calculating…'),
    pong: t(lang, '🏓 **Pong!** Latencia: **', '🏓 **Pong!** Latency: **'),
    pongMid: t(lang, ' ms** · API: **', ' ms** · API: **'),
    avatarDe: `🖼️ ${t(lang, 'Avatar de ', 'Avatar of ')}`,
    version: t(lang, 'Versión', 'Version'),
    servidores: t(lang, 'Servidores', 'Servers'),
    miembros: t(lang, 'Miembros', 'Members'),
    uptimeLbl: t(lang, 'Uptime', 'Uptime'),
    pingApi: t(lang, 'Ping API', 'API ping'),
    libreria: t(lang, 'Librería', 'Library'),
    propietario: t(lang, 'Propietario', 'Owner'),
    creado: t(lang, 'Creado', 'Created'),
    canales: t(lang, 'Canales', 'Channels'),
    roles: t(lang, 'Roles', 'Roles'),
    emojis: t(lang, 'Emojis', 'Emojis'),
    boost: t(lang, 'Boost', 'Boost'),
    sinNivel: t(lang, 'Sin nivel', 'No level'),
    nivelPfx: t(lang, 'Nivel ', 'Level '),
    usuarioLbl: t(lang, 'Usuario', 'User'),
    id: 'ID',
    cuentaCreada: t(lang, 'Cuenta creada', 'Account created'),
    seUnio: t(lang, 'Se unió', 'Joined'),
    ninguno: t(lang, 'Ninguno', 'None'),
    ayudaTitle: `📖 ${t(lang, 'Ayuda de ', 'Help for ')}${name}`,
    ayudaFooter: t(lang, 'Generado con Max-IA', 'Generated with Max-IA'),
  };

  return `const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const COLOR = ${colorInt};
const BOT_NAME = ${q(name)};
const LABELS = ${JSON.stringify(labels)};

module.exports = {
  category: 'utilidad',
  commands: [
    {
      category: 'utilidad',
      data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription(${q(d.ping)}),
      async execute(interaction) {
        const inicio = Date.now();
        await interaction.reply({ content: ${q(d.calculando)}, flags: 64 });
        const latencia = Date.now() - inicio;
        await interaction.editReply({
          content: ${q(d.pong)} + latencia + ${q(d.pongMid)} + Math.round(interaction.client.ws.ping) + ' ms**',
        });
      },
    },
    {
      category: 'utilidad',
      data: new SlashCommandBuilder()
        .setName('info')
        .setDescription(${q(d.info)}),
      async execute(interaction, client) {
        const uptimeMs = client.uptime || 0;
        const total = Math.floor(uptimeMs / 1000);
        const dias = Math.floor(total / 86400);
        const horas = Math.floor((total % 86400) / 3600);
        const mins = Math.floor((total % 3600) / 60);
        const segs = total % 60;
        const uptime = (dias > 0 ? dias + 'd ' : '') + horas + 'h ' + mins + 'm ' + segs + 's';
        let usuarios = 0;
        for (const guild of client.guilds.cache.values()) {
          usuarios += guild.memberCount;
        }
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle('ℹ️ ' + client.user.username)
          .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
          .addFields(
            { name: ${q(d.version)}, value: '1.0.0', inline: true },
            { name: ${q(d.servidores)}, value: String(client.guilds.cache.size), inline: true },
            { name: ${q(d.miembros)}, value: String(usuarios), inline: true },
            { name: ${q(d.uptimeLbl)}, value: uptime, inline: true },
            { name: ${q(d.pingApi)}, value: Math.round(client.ws.ping) + ' ms', inline: true },
            { name: ${q(d.libreria)}, value: 'discord.js v14', inline: true },
          );
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'utilidad',
      data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription(${q(d.avatar)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuario)})),
      async execute(interaction) {
        const user = interaction.options.getUser('usuario') || interaction.user;
        const url = user.displayAvatarURL({ size: 512, extension: 'png' });
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.avatarDe)} + user.username)
          .setURL(url)
          .setImage(url);
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'utilidad',
      data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription(${q(d.serverinfo)}),
      async execute(interaction) {
        const guild = interaction.guild;
        const owner = await guild.fetchOwner().catch(() => null);
        const texto = guild.channels.cache.filter((c) => [0, 5, 10, 11, 12, 15].includes(c.type)).size;
        const voz = guild.channels.cache.filter((c) => c.type === 2).size;
        const categorias = guild.channels.cache.filter((c) => c.type === 4).size;
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle('🏠 ' + guild.name)
          .setThumbnail(guild.iconURL({ size: 256 }))
          .addFields(
            { name: ${q(d.propietario)}, value: owner ? owner.user.username : '—', inline: true },
            { name: ${q(d.id)}, value: guild.id, inline: true },
            { name: ${q(d.creado)}, value: '<t:' + Math.floor(guild.createdTimestamp / 1000) + ':F>', inline: true },
            { name: ${q(d.miembros)}, value: String(guild.memberCount), inline: true },
            { name: ${q(d.canales)}, value: '💬 ' + texto + ' · 🔊 ' + voz + ' · 📁 ' + categorias, inline: true },
            { name: ${q(d.roles)}, value: String(guild.roles.cache.size), inline: true },
            { name: ${q(d.emojis)}, value: String(guild.emojis.cache.size), inline: true },
            { name: ${q(d.boost)}, value: guild.premiumTier === 0 ? ${q(d.sinNivel)} : ${q(d.nivelPfx)} + guild.premiumTier, inline: true },
          );
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'utilidad',
      data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription(${q(d.userinfo)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuario)})),
      async execute(interaction) {
        const user = interaction.options.getUser('usuario') || interaction.user;
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        const fields = [
          { name: ${q(d.usuarioLbl)}, value: user.username, inline: true },
          { name: ${q(d.id)}, value: user.id, inline: true },
          { name: ${q(d.cuentaCreada)}, value: '<t:' + Math.floor(user.createdTimestamp / 1000) + ':F>', inline: true },
        ];
        if (member) {
          fields.push({
            name: ${q(d.seUnio)},
            value: member.joinedTimestamp ? '<t:' + Math.floor(member.joinedTimestamp / 1000) + ':F>' : '—',
            inline: true,
          });
          const roles = member.roles.cache
            .filter((r) => r.id !== interaction.guild.id)
            .sort((a, b) => b.position - a.position)
            .map((r) => '@' + r.name)
            .slice(0, 12);
          fields.push({
            name: ${q(d.roles)} + ' (' + roles.length + ')',
            value: roles.length > 0 ? roles.join(', ') : ${q(d.ninguno)},
          });
        }
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle('👤 ' + user.username)
          .setThumbnail(user.displayAvatarURL({ size: 256 }))
          .addFields(fields);
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'utilidad',
      data: new SlashCommandBuilder()
        .setName('ayuda')
        .setDescription(${q(d.ayuda)}),
      async execute(interaction) {
        const groups = new Map();
        for (const cmd of interaction.client.commands.values()) {
          const cat = cmd.category || 'utilidad';
          if (!groups.has(cat)) groups.set(cat, []);
          groups.get(cat).push('/' + cmd.data.name + ' — ' + cmd.data.description);
        }
        const lineas = [];
        for (const [cat, cmds] of groups) {
          lineas.push('**' + (LABELS[cat] || cat) + '**\\n' + cmds.join('\\n'));
        }
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.ayudaTitle)})
          .setDescription(lineas.join('\\n\\n').slice(0, 3900))
          .setFooter({ text: ${q(d.ayudaFooter)} });
        return interaction.reply({ embeds: [embed] });
      },
    },
  ],
};
`;
}

function emitModeracion(ctx: EmitCtx): string {
  const { lang, colorInt } = ctx;
  const d = {
    ban: t(lang, 'Banea a un usuario del servidor', 'Ban a user from the server'),
    kick: t(lang, 'Expulsa a un usuario del servidor', 'Kick a user from the server'),
    timeout: t(lang, 'Silencia a un usuario temporalmente', 'Temporarily silence a user'),
    purge: t(lang, 'Borra hasta 100 mensajes del canal', 'Delete up to 100 messages in the channel'),
    warn: t(lang, 'Advierte a un usuario (registro persistente)', 'Warn a user (persistent record)'),
    warns: t(lang, 'Consulta las advertencias de un usuario', "Check a user's warnings"),
    usuarioBan: t(lang, 'Usuario a banear', 'User to ban'),
    usuarioKick: t(lang, 'Usuario a expulsar', 'User to kick'),
    usuarioMute: t(lang, 'Usuario a silenciar', 'User to mute'),
    usuarioWarn: t(lang, 'Usuario advertido', 'User to warn'),
    usuario: t(lang, 'Usuario (opcional)', 'User (optional)'),
    razon: t(lang, 'Motivo', 'Reason'),
    razonBan: t(lang, 'Motivo del baneo', 'Ban reason'),
    razonKick: t(lang, 'Motivo de la expulsión', 'Kick reason'),
    razonWarn: t(lang, 'Motivo de la advertencia', 'Warning reason'),
    minutos: t(lang, 'Duración en minutos (1-40320)', 'Duration in minutes (1-40320)'),
    cantidad: t(lang, 'Cantidad de mensajes (1-100)', 'Number of messages (1-100)'),
    // mensajes
    noTuMismo: t(lang, '❌ No puedes hacer esto contigo mismo.', '❌ You cannot do this to yourself.'),
    jerarquia: t(lang, '❌ No puedo: su jerarquía es igual o superior a la mía.', "❌ I can't: their hierarchy is equal or higher than mine."),
    noEnServidor: t(lang, '❌ Ese usuario no está en el servidor.', "❌ That user isn't in this server."),
    sinMotivo: t(lang, 'Sin motivo especificado', 'No reason specified'),
    baneado: t(lang, '🔨 Usuario baneado', '🔨 User banned'),
    baneadoDesc: t(lang, ' fue baneado del servidor.\nMotivo: ', ' was banned from the server.\nReason: '),
    expulsado: t(lang, '👢 Usuario expulsado', '👢 User kicked'),
    expulsadoDesc: t(lang, ' fue expulsado.\nMotivo: ', ' was kicked.\nReason: '),
    silenciado: t(lang, '🔇 Usuario silenciado', '🔇 User muted'),
    silenciadoDesc: t(lang, ' está silenciado durante **', ' is muted for **'),
    silenciadoFin: t(lang, ' minutos**.\nMotivo: ', ' minutes**.\nReason: '),
    borrados: t(lang, '🗑️ Mensajes borrados', '🗑️ Messages deleted'),
    borradosDesc: t(lang, 'Se eliminaron **', 'Deleted **'),
    borradosFin: t(lang, '** mensajes del canal.', '** messages from the channel.'),
    purgeError: t(lang, '❌ No pude borrar esos mensajes (posiblemente tengan más de 14 días).', "❌ I couldn't delete those messages (they may be over 14 days old)."),
    noBorrarCanal: t(lang, '❌ No se pueden borrar mensajes en este canal.', "❌ Messages can't be deleted in this channel."),
    warnOk: t(lang, '⚠️ Advertencia registrada', '⚠️ Warning recorded'),
    warnDesc: t(lang, '** ahora tiene **', ' now has **'),
    warnDescFin: t(lang, '** advertencia(s).\nMotivo: ', '** warning(s).\nReason: '),
    botWarn: t(lang, '❌ No se puede advertir a un bot.', "❌ You can't warn a bot."),
    warnsDe: t(lang, '⚠️ Advertencias de ', '⚠️ Warnings of '),
    sinWarns: t(lang, '✅ Este usuario no tiene advertencias.', '✅ This user has no warnings.'),
  };

  return `const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { loadData, saveData } = require('../utils');

const COLOR = ${colorInt};

function modEmbed(title, description) {
  return new EmbedBuilder().setColor(COLOR).setTitle(title).setDescription(description).setTimestamp();
}

module.exports = {
  category: 'moderacion',
  commands: [
    {
      category: 'moderacion',
      data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription(${q(d.ban)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioBan)}).setRequired(true))
        .addStringOption((o) => o.setName('razon').setDescription(${q(d.razonBan)}))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const reason = interaction.options.getString('razon') || ${q(d.sinMotivo)};
        if (target.id === interaction.user.id) {
          return interaction.reply({ content: ${q(d.noTuMismo)}, flags: 64 });
        }
        const member = await interaction.guild.members.fetch(target.id).catch(() => null);
        if (member && !member.bannable) {
          return interaction.reply({ content: ${q(d.jerarquia)}, flags: 64 });
        }
        await interaction.guild.members.ban(target, { reason });
        const embed = modEmbed(${q(d.baneado)}, '**' + target.username + '**' + ${q(d.baneadoDesc)} + reason);
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'moderacion',
      data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription(${q(d.kick)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioKick)}).setRequired(true))
        .addStringOption((o) => o.setName('razon').setDescription(${q(d.razonKick)}))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const reason = interaction.options.getString('razon') || ${q(d.sinMotivo)};
        if (target.id === interaction.user.id) {
          return interaction.reply({ content: ${q(d.noTuMismo)}, flags: 64 });
        }
        const member = await interaction.guild.members.fetch(target.id).catch(() => null);
        if (!member) {
          return interaction.reply({ content: ${q(d.noEnServidor)}, flags: 64 });
        }
        if (!member.kickable) {
          return interaction.reply({ content: ${q(d.jerarquia)}, flags: 64 });
        }
        await member.kick(reason);
        const embed = modEmbed(${q(d.expulsado)}, '**' + target.username + '**' + ${q(d.expulsadoDesc)} + reason);
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'moderacion',
      data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription(${q(d.timeout)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioMute)}).setRequired(true))
        .addIntegerOption((o) => o.setName('minutos').setDescription(${q(d.minutos)}).setRequired(true).setMinValue(1).setMaxValue(40320))
        .addStringOption((o) => o.setName('razon').setDescription(${q(d.razon)}))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const minutos = interaction.options.getInteger('minutos', true);
        const reason = interaction.options.getString('razon') || ${q(d.sinMotivo)};
        const member = await interaction.guild.members.fetch(target.id).catch(() => null);
        if (!member) {
          return interaction.reply({ content: ${q(d.noEnServidor)}, flags: 64 });
        }
        if (!member.moderatable) {
          return interaction.reply({ content: ${q(d.jerarquia)}, flags: 64 });
        }
        await member.timeout(minutos * 60 * 1000, reason);
        const embed = modEmbed(
          ${q(d.silenciado)},
          '**' + target.username + '**' + ${q(d.silenciadoDesc)} + minutos + ${q(d.silenciadoFin)} + reason,
        );
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'moderacion',
      data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription(${q(d.purge)})
        .addIntegerOption((o) => o.setName('cantidad').setDescription(${q(d.cantidad)}).setRequired(true).setMinValue(1).setMaxValue(100))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
      async execute(interaction) {
        const cantidad = interaction.options.getInteger('cantidad', true);
        const channel = interaction.channel;
        if (!channel || typeof channel.bulkDelete !== 'function') {
          return interaction.reply({ content: ${q(d.noBorrarCanal)}, flags: 64 });
        }
        try {
          const borrados = await channel.bulkDelete(cantidad, true);
          const embed = modEmbed(
            ${q(d.borrados)},
            ${q(d.borradosDesc)} + borrados.size + ${q(d.borradosFin)},
          );
          return interaction.reply({ embeds: [embed] });
        } catch (error) {
          console.error('Error en purge:', error);
          return interaction.reply({ content: ${q(d.purgeError)}, flags: 64 });
        }
      },
    },
    {
      category: 'moderacion',
      data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription(${q(d.warn)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioWarn)}).setRequired(true))
        .addStringOption((o) => o.setName('razon').setDescription(${q(d.razonWarn)}))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const reason = interaction.options.getString('razon') || ${q(d.sinMotivo)};
        if (target.bot) {
          return interaction.reply({ content: ${q(d.botWarn)}, flags: 64 });
        }
        const warns = loadData('warns.json', {});
        const key = interaction.guild.id + ':' + target.id;
        const list = Array.isArray(warns[key]) ? warns[key] : [];
        list.push({ reason: reason, by: interaction.user.username, at: Date.now() });
        warns[key] = list;
        saveData('warns.json', warns);
        const embed = modEmbed(
          ${q(d.warnOk)},
          '**' + target.username + '**' + ${q(d.warnDesc)} + list.length + ${q(d.warnDescFin)} + reason,
        );
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'moderacion',
      data: new SlashCommandBuilder()
        .setName('warns')
        .setDescription(${q(d.warns)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuario)}))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario') || interaction.user;
        const warns = loadData('warns.json', {});
        const list = warns[interaction.guild.id + ':' + target.id] || [];
        if (!Array.isArray(list) || list.length === 0) {
          return interaction.reply({ content: ${q(d.sinWarns)}, flags: 64 });
        }
        const lineas = list.slice(-10).map((w, i) => {
          const fecha = w.at ? '<t:' + Math.floor(w.at / 1000) + ':R>' : '';
          return (i + 1) + '. ' + w.reason + ' — ' + w.by + ' ' + fecha;
        });
        const embed = modEmbed(${q(d.warnsDe)} + target.username, lineas.join('\\n'));
        return interaction.reply({ embeds: [embed] });
      },
    },
  ],
};
`;
}

function emitEconomia(ctx: EmitCtx): string {
  const { lang, colorInt } = ctx;
  const d = {
    balance: t(lang, 'Consulta el saldo de monedas', 'Check the coin balance'),
    daily: t(lang, 'Reclama tu recompensa diaria', 'Claim your daily reward'),
    work: t(lang, 'Trabaja para ganar monedas', 'Work to earn coins'),
    pay: t(lang, 'Transfiere monedas a otro usuario', 'Transfer coins to another user'),
    usuario: t(lang, 'Usuario (opcional)', 'User (optional)'),
    usuarioRecibe: t(lang, 'Usuario que recibe', 'Receiving user'),
    cantidad: t(lang, 'Cantidad de monedas', 'Coin amount'),
    saldoDe: t(lang, '💰 Saldo de ', '💰 Balance of '),
    yaDiario: t(lang, '⏳ Ya reclamaste tu recompensa diaria. Vuelve en **', '⏳ You already claimed your daily reward. Come back in **'),
    minutosLbl: t(lang, ' minutos**.', ' minutes**.'),
    premioDiario: t(lang, '🎁 Recompensa diaria', '🎁 Daily reward'),
    premioDiarioDesc: t(lang, 'Ganaste **', 'You earned **'),
    saldoActual: t(lang, '**. Saldo actual: **', '**. Current balance: **'),
    descansa: t(lang, '⏳ Descansa un poco: podrás trabajar en **', '⏳ Take a break: you can work again in **'),
    minLbl: t(lang, ' min**.', ' min**.'),
    trabajoOk: t(lang, '💼 Trabajo completado', '💼 Job completed'),
    ganaste: t(lang, ' y ganó **', ' and earned **'),
    botPay: t(lang, '❌ No puedes pagar a un bot.', "❌ You can't pay a bot."),
    saldoInsuf: t(lang, '❌ Saldo insuficiente. Tienes ', '❌ Insufficient balance. You have '),
    pagado: t(lang, '✅ Pago realizado', '✅ Payment sent'),
    pagadoDesc: t(lang, ' transfirió ', ' transferred '),
    pagadoFin: t(lang, ' a ', ' to '),
  };

  // trabajos localizados
  const jobs = lang === 'es'
    ? [
        { t: 'repartiste pizzas', min: 100, max: 300 },
        { t: 'ayudaste en el servidor', min: 50, max: 250 },
        { t: 'vendiste artesanías', min: 150, max: 400 },
        { t: 'hiciste un trabajo freelance', min: 200, max: 500 },
        { t: 'encontraste monedas en la calle', min: 20, max: 120 },
      ]
    : [
        { t: 'delivered pizzas', min: 100, max: 300 },
        { t: 'helped around the server', min: 50, max: 250 },
        { t: 'sold some crafts', min: 150, max: 400 },
        { t: 'did a freelance gig', min: 200, max: 500 },
        { t: 'found coins on the street', min: 20, max: 120 },
      ];

  return `const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { loadData, saveData, formatCoins } = require('../utils');

const COLOR = ${colorInt};
const TRABAJOS = ${JSON.stringify(jobs)};

function getCoins(econ, key) {
  const value = econ[key];
  return typeof value === 'number' ? value : 500;
}

module.exports = {
  category: 'economia',
  commands: [
    {
      category: 'economia',
      data: new SlashCommandBuilder()
        .setName('balance')
        .setDescription(${q(d.balance)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuario)})),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario') || interaction.user;
        const econ = loadData('economy.json', {});
        const coins = getCoins(econ, interaction.guild.id + ':' + target.id);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.saldoDe)} + target.username)
          .setThumbnail(target.displayAvatarURL({ size: 128 }))
          .setDescription('**' + formatCoins(coins, ${q(lang)}) + '**')
          .setTimestamp();
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'economia',
      data: new SlashCommandBuilder()
        .setName('daily')
        .setDescription(${q(d.daily)}),
      async execute(interaction) {
        const econ = loadData('economy.json', {});
        const key = interaction.guild.id + ':' + interaction.user.id;
        const now = Date.now();
        const last = typeof econ[key + ':lastDaily'] === 'number' ? econ[key + ':lastDaily'] : 0;
        const unDia = 24 * 60 * 60 * 1000;
        if (now - last < unDia) {
          const falta = Math.ceil((unDia - (now - last)) / 60000);
          return interaction.reply({ content: ${q(d.yaDiario)} + falta + ${q(d.minutosLbl)}, flags: 64 });
        }
        const premio = 250 + Math.floor(Math.random() * 501);
        econ[key] = getCoins(econ, key) + premio;
        econ[key + ':lastDaily'] = now;
        saveData('economy.json', econ);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.premioDiario)})
          .setDescription(
            ${q(d.premioDiarioDesc)} + formatCoins(premio, ${q(lang)}) +
            ${q(d.saldoActual)} + formatCoins(econ[key], ${q(lang)}) + '**',
          );
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'economia',
      data: new SlashCommandBuilder()
        .setName('work')
        .setDescription(${q(d.work)}),
      async execute(interaction) {
        const econ = loadData('economy.json', {});
        const key = interaction.guild.id + ':' + interaction.user.id;
        const now = Date.now();
        const last = typeof econ[key + ':lastWork'] === 'number' ? econ[key + ':lastWork'] : 0;
        const tresMin = 3 * 60 * 1000;
        if (now - last < tresMin) {
          const falta = Math.ceil((tresMin - (now - last)) / 60000);
          return interaction.reply({ content: ${q(d.descansa)} + falta + ${q(d.minLbl)}, flags: 64 });
        }
        const trabajo = TRABAJOS[Math.floor(Math.random() * TRABAJOS.length)];
        const ganado = trabajo.min + Math.floor(Math.random() * (trabajo.max - trabajo.min + 1));
        econ[key] = getCoins(econ, key) + ganado;
        econ[key + ':lastWork'] = now;
        saveData('economy.json', econ);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.trabajoOk)})
          .setDescription(
            interaction.user.username + ' ' + trabajo.t + ${q(d.ganaste)} + formatCoins(ganado, ${q(lang)}) + '**',
          );
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'economia',
      data: new SlashCommandBuilder()
        .setName('pay')
        .setDescription(${q(d.pay)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioRecibe)}).setRequired(true))
        .addIntegerOption((o) => o.setName('cantidad').setDescription(${q(d.cantidad)}).setRequired(true).setMinValue(1).setMaxValue(1000000)),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const cantidad = interaction.options.getInteger('cantidad', true);
        if (target.bot) {
          return interaction.reply({ content: ${q(d.botPay)}, flags: 64 });
        }
        if (target.id === interaction.user.id) {
          return interaction.reply({ content: ${q(d.botPay)}, flags: 64 });
        }
        const econ = loadData('economy.json', {});
        const fromKey = interaction.guild.id + ':' + interaction.user.id;
        const toKey = interaction.guild.id + ':' + target.id;
        const saldo = getCoins(econ, fromKey);
        if (saldo < cantidad) {
          return interaction.reply({
            content: ${q(d.saldoInsuf)} + formatCoins(saldo, ${q(lang)}) + '.',
            flags: 64,
          });
        }
        econ[fromKey] = saldo - cantidad;
        econ[toKey] = getCoins(econ, toKey) + cantidad;
        saveData('economy.json', econ);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.pagado)})
          .setDescription(
            '**' + interaction.user.username + '**' + ${q(d.pagadoDesc)} +
            formatCoins(cantidad, ${q(lang)}) + ${q(d.pagadoFin)} + '**' + target.username + '**',
          );
        return interaction.reply({ embeds: [embed] });
      },
    },
  ],
};
`;
}

function emitNivel(ctx: EmitCtx): string {
  const { lang, colorInt } = ctx;
  const d = {
    rank: t(lang, 'Muestra tu nivel y experiencia', 'Show your level and XP'),
    level: t(lang, 'Muestra tu nivel actual', 'Show your current level'),
    usuario: t(lang, 'Usuario (opcional)', 'User (optional)'),
    rangoDe: t(lang, '📈 Rango de ', '📈 Rank of '),
    nivelDe: t(lang, '📊 Nivel de ', '📊 Level of '),
    nivelLbl: t(lang, 'Nivel', 'Level'),
    xpLbl: 'XP',
    progreso: t(lang, 'Progreso', 'Progress'),
    footerXp: t(lang, 'Gana XP hablando en el servidor', 'Earn XP by chatting in the server'),
    footerNivel: t(lang, 'Sigue hablando para subir', 'Keep chatting to level up'),
  };

  return `const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { loadData } = require('../utils');

const COLOR = ${colorInt};

function getEntry(levels, key) {
  const entry = levels[key];
  if (entry && typeof entry.xp === 'number' && typeof entry.level === 'number') return entry;
  return { xp: 0, level: 0 };
}

function neededFor(level) {
  return 100 + level * 50;
}

module.exports = {
  category: 'nivel',
  commands: [
    {
      category: 'nivel',
      data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription(${q(d.rank)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuario)})),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario') || interaction.user;
        const levels = loadData('levels.json', {});
        const entry = getEntry(levels, interaction.guild.id + ':' + target.id);
        const need = neededFor(entry.level);
        const pct = Math.max(0, Math.min(1, entry.xp / need));
        const filled = Math.round(pct * 20);
        const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.rangoDe)} + target.username)
          .setThumbnail(target.displayAvatarURL({ size: 256 }))
          .addFields(
            { name: ${q(d.nivelLbl)}, value: String(entry.level), inline: true },
            { name: ${q(d.xpLbl)}, value: entry.xp + ' / ' + need, inline: true },
            { name: ${q(d.progreso)}, value: bar },
          )
          .setFooter({ text: ${q(d.footerXp)} });
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'nivel',
      data: new SlashCommandBuilder()
        .setName('level')
        .setDescription(${q(d.level)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuario)})),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario') || interaction.user;
        const levels = loadData('levels.json', {});
        const entry = getEntry(levels, interaction.guild.id + ':' + target.id);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.nivelDe)} + target.username)
          .setThumbnail(target.displayAvatarURL({ size: 256 }))
          .setDescription(${q(d.nivelLbl + ': **')} + entry.level + '** · XP: **' + entry.xp + '**')
          .setFooter({ text: ${q(d.footerNivel)} });
        return interaction.reply({ embeds: [embed] });
      },
    },
  ],
};
`;
}

function emitSorteos(ctx: EmitCtx): string {
  const { lang, colorInt } = ctx;
  const d = {
    sorteo: t(lang, 'Crea un sorteo con botón de participación', 'Create a giveaway with a join button'),
    premio: t(lang, 'Qué se gana', 'What is won'),
    duracion: t(lang, 'Duración: 30s, 10m, 2h, 1d', 'Duration: 30s, 10m, 2h, 1d'),
    ganadores: t(lang, 'Cantidad de ganadores (1-20)', 'Number of winners (1-20)'),
    duracionInvalida: t(lang, '❌ Duración no válida. Usa formatos como 30s, 10m, 2h o 1d.', '❌ Invalid duration. Use formats like 30s, 10m, 2h or 1d.'),
    min10: t(lang, '❌ La duración mínima es de 10 segundos.', '❌ Minimum duration is 10 seconds.'),
    max7: t(lang, '❌ La duración máxima es de 7 días.', '❌ Maximum duration is 7 days.'),
    titulo: '🎉 ' + t(lang, 'Sorteo', 'Giveaway'),
    descripcion: t(lang, 'Pulsa el botón **Participar** para entrar.', 'Press the **Join** button to enter.'),
    fPremio: t(lang, 'Premio', 'Prize'),
    fDuracion: t(lang, 'Duración', 'Duration'),
    fGanadores: t(lang, 'Ganadores', 'Winners'),
    footer: t(lang, 'Organizado por ', 'Hosted by '),
    btnJoin: t(lang, 'Participar', 'Join'),
    btnDone: t(lang, 'Finalizado', 'Ended'),
    joined: t(lang, '✅ Estás participando. ¡Mucha suerte!', "✅ You're in. Good luck!"),
    ganadoresLbl: t(lang, '🏆 Ganadores: ', '🏆 Winners: '),
    sinParticipantes: t(lang, 'No hubo participantes.', 'No participants.'),
    footerFin: t(lang, 'Sorteo finalizado', 'Giveaway ended'),
  };

  return `const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const COLOR = ${colorInt};

function parseDuration(texto) {
  const match = /^(\\d+)\\s*(s|m|h|d)$/i.exec(String(texto).trim());
  if (!match) return null;
  const cantidad = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const mult = unit === 's' ? 1000 : unit === 'm' ? 60000 : unit === 'h' ? 3600000 : 86400000;
  return cantidad * mult;
}

module.exports = {
  category: 'sorteos',
  commands: [
    {
      category: 'sorteos',
      data: new SlashCommandBuilder()
        .setName('sorteo')
        .setDescription(${q(d.sorteo)})
        .addStringOption((o) => o.setName('premio').setDescription(${q(d.premio)}).setRequired(true))
        .addStringOption((o) => o.setName('duracion').setDescription(${q(d.duracion)}).setRequired(true))
        .addIntegerOption((o) => o.setName('ganadores').setDescription(${q(d.ganadores)}).setMinValue(1).setMaxValue(20)),
      async execute(interaction) {
        const premio = interaction.options.getString('premio', true);
        const duracionTexto = interaction.options.getString('duracion', true);
        const totalGanadores = interaction.options.getInteger('ganadores') || 1;
        const ms = parseDuration(duracionTexto);
        if (!ms) {
          return interaction.reply({ content: ${q(d.duracionInvalida)}, flags: 64 });
        }
        if (ms < 10000) {
          return interaction.reply({ content: ${q(d.min10)}, flags: 64 });
        }
        if (ms > 7 * 86400000) {
          return interaction.reply({ content: ${q(d.max7)}, flags: 64 });
        }

        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.titulo)})
          .setDescription(${q(d.descripcion)})
          .addFields(
            { name: ${q(d.fPremio)}, value: premio, inline: true },
            { name: ${q(d.fDuracion)}, value: duracionTexto, inline: true },
            { name: ${q(d.fGanadores)}, value: String(totalGanadores), inline: true },
          )
          .setFooter({ text: ${q(d.footer)} + interaction.user.username })
          .setTimestamp();

        const fila = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('sorteo_join')
            .setLabel(${q(d.btnJoin)})
            .setStyle(ButtonStyle.Primary)
            .setEmoji('🎉'),
        );

        await interaction.reply({ embeds: [embed], components: [fila] });
        const mensaje = await interaction.fetchReply();

        const participantes = new Set();
        const collector = mensaje.createMessageComponentCollector({
          time: ms,
          filter: (i) => i.customId === 'sorteo_join',
        });

        collector.on('collect', (i) => {
          participantes.add(i.user.id);
          i.reply({ content: ${q(d.joined)}, flags: 64 }).catch(() => {});
        });

        collector.on('end', async () => {
          const pool = Array.from(participantes);
          const ganadores = [];
          const cantidad = Math.min(totalGanadores, pool.length);
          for (let i = 0; i < cantidad; i += 1) {
            const idx = Math.floor(Math.random() * pool.length);
            ganadores.push(pool.splice(idx, 1)[0]);
          }
          const filaFinal = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId('sorteo_join')
              .setLabel(${q(d.btnDone)})
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(true)
              .setEmoji('🎉'),
          );
          const descripcion = ganadores.length > 0
            ? ${q(d.ganadoresLbl)} + ganadores.map((id) => '<@' + id + '>').join(', ')
            : ${q(d.sinParticipantes)};
          const embedFinal = EmbedBuilder.from(embed)
            .setDescription(descripcion)
            .setFooter({ text: ${q(d.footerFin)} });
          await mensaje.edit({ embeds: [embedFinal], components: [filaFinal] }).catch(() => {});
        });

        return null;
      },
    },
  ],
};
`;
}

function emitSocial(ctx: EmitCtx): string {
  const { lang, colorInt } = ctx;
  const d = {
    ball: t(lang, 'La bola mágica responde a tu pregunta', 'The magic 8 ball answers your question'),
    pregunta: t(lang, 'Tu pregunta', 'Your question'),
    abrazo: t(lang, 'Abraza a otro miembro del servidor', 'Hug another server member'),
    mimo: t(lang, 'Mima a otro miembro del servidor', 'Pamper another server member'),
    usuarioAbrazo: t(lang, 'Usuario a abrazar', 'User to hug'),
    usuarioMimo: t(lang, 'Usuario a mimar', 'User to pamper'),
    titulo8: t(lang, '🎱 Pregunta de ', '🎱 Question from '),
    abrazoDe: t(lang, '🤗 ', '🤗 '),
    abrazoEn: t(lang, ' abraza a ', ' hugs '),
    abrazoDesc: t(lang, '¡Qué bonito ambiente en el servidor!', 'What a lovely vibe in the server!'),
    mimoDe: t(lang, '🥰 ', '🥰 '),
    mimoEn: t(lang, ' mima a ', ' pampers '),
    mimoDesc: t(lang, 'Un poco de cariño para la comunidad.', 'A little love for the community.'),
  };

  const respuestas = lang === 'es'
    ? [
        'Es cierto.',
        'Sin duda.',
        'No cuentes con eso.',
        'Ahora no, pregunta luego.',
        'Parece que sí.',
        'Muy dudoso.',
        'Definitivamente no.',
        'Las señales apuntan que sí.',
        'No puedo predecirlo.',
        'Vuelve a preguntar.',
      ]
    : [
        'It is certain.',
        'Without a doubt.',
        "Don't count on it.",
        'Reply hazy, try again.',
        'Looks like yes.',
        'Very doubtful.',
        'Definitely not.',
        'Signs point to yes.',
        'Cannot predict now.',
        'Ask again later.',
      ];

  return `const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const COLOR = ${colorInt};
const RESPUESTAS = ${JSON.stringify(respuestas)};

module.exports = {
  category: 'social',
  commands: [
    {
      category: 'social',
      data: new SlashCommandBuilder()
        .setName('8ball')
        .setDescription(${q(d.ball)})
        .addStringOption((o) => o.setName('pregunta').setDescription(${q(d.pregunta)}).setRequired(true)),
      async execute(interaction) {
        const pregunta = interaction.options.getString('pregunta', true);
        const respuesta = RESPUESTAS[Math.floor(Math.random() * RESPUESTAS.length)];
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.titulo8)} + interaction.user.username)
          .setDescription('**' + pregunta + '**\\n\\n' + respuesta);
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'social',
      data: new SlashCommandBuilder()
        .setName('abrazo')
        .setDescription(${q(d.abrazo)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioAbrazo)}).setRequired(true)),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.abrazoDe)} + interaction.user.username + ${q(d.abrazoEn)} + target.username)
          .setDescription(${q(d.abrazoDesc)})
          .setThumbnail(target.displayAvatarURL({ size: 128 }));
        return interaction.reply({ embeds: [embed] });
      },
    },
    {
      category: 'social',
      data: new SlashCommandBuilder()
        .setName('mimo')
        .setDescription(${q(d.mimo)})
        .addUserOption((o) => o.setName('usuario').setDescription(${q(d.usuarioMimo)}).setRequired(true)),
      async execute(interaction) {
        const target = interaction.options.getUser('usuario', true);
        const embed = new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(${q(d.mimoDe)} + interaction.user.username + ${q(d.mimoEn)} + target.username)
          .setDescription(${q(d.mimoDesc)})
          .setThumbnail(target.displayAvatarURL({ size: 128 }));
        return interaction.reply({ embeds: [embed] });
      },
    },
  ],
};
`;
}

function emitIa(ctx: EmitCtx): string {
  const { lang, name, colorInt } = ctx;
  const d = {
    preguntar: t(lang, 'Pregúntale algo a la IA del bot', "Ask the bot's AI a question"),
    pregunta: t(lang, 'Tu pregunta', 'Your question'),
    sinClave: t(lang, '⚠️ La IA no está configurada. Añade **AI_API_KEY** a tu archivo .env para activarla.', '⚠️ AI is not configured. Add **AI_API_KEY** to your .env file to enable it.'),
    titulo: t(lang, '🤖 Respuesta de ', '🤖 Answer from '),
    errorIa: t(lang, '❌ No pude obtener una respuesta de la IA. Inténtalo de nuevo en unos segundos.', "❌ I couldn't get an answer from the AI. Try again in a few seconds."),
  };
  const systemText = t(
    lang,
    `Eres ${name}, un asistente amable dentro de Discord. Responde en español, con claridad y en un máximo de 3 líneas. Sé útil y amigable.`,
    `You are ${name}, a friendly assistant inside Discord. Answer in English, clearly and in at most 3 lines. Be helpful and friendly.`,
  );

  return `const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const COLOR = ${colorInt};
const SYSTEM = ${q(systemText)};

module.exports = {
  category: 'ia',
  commands: [
    {
      category: 'ia',
      data: new SlashCommandBuilder()
        .setName('preguntar')
        .setDescription(${q(d.preguntar)})
        .addStringOption((o) => o.setName('pregunta').setDescription(${q(d.pregunta)}).setRequired(true)),
      async execute(interaction) {
        const pregunta = interaction.options.getString('pregunta', true);
        const apiKey = process.env.AI_API_KEY;
        if (!apiKey) {
          return interaction.reply({ content: ${q(d.sinClave)}, flags: 64 });
        }
        await interaction.deferReply({ flags: 64 });
        try {
          const respuesta = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: 'Bearer ' + apiKey,
            },
            body: JSON.stringify({
              model: process.env.AI_MODEL || 'gpt-4o-mini',
              messages: [
                { role: 'system', content: SYSTEM },
                { role: 'user', content: pregunta },
              ],
              max_tokens: 500,
            }),
          });
          if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
          const datos = await respuesta.json();
          const contenido = (datos.choices && datos.choices[0] && datos.choices[0].message
            ? datos.choices[0].message.content
            : '') || '';
          const texto = String(contenido).trim();
          if (!texto) throw new Error('Respuesta vacía');
          const embed = new EmbedBuilder()
            .setColor(COLOR)
            .setTitle(${q(d.titulo)} + interaction.client.user.username)
            .setDescription(texto.slice(0, 3900));
          await interaction.editReply({ embeds: [embed] });
        } catch (error) {
          console.error('Error de IA:', error);
          await interaction.editReply({ content: ${q(d.errorIa)} });
        }
      },
    },
  ],
};
`;
}

/* ============ index.js / deploy / utils ============ */

function emitIndex(ctx: EmitCtx): string {
  const { lang, name, tagline, colorInt, categories } = ctx;
  const hasWelcome = categories.includes('bienvenida');
  const hasLevel = categories.includes('nivel');

  const intents = ['GatewayIntentBits.Guilds'];
  if (hasLevel) intents.push('GatewayIntentBits.GuildMessages');
  if (hasWelcome) intents.push('GatewayIntentBits.GuildMembers');
  const intentsText = intents.map((i) => `    ${i}`).join(',\n');

  const welcomeCode = `
// ── Bienvenida ──────────────────────────────────────────────────
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const channel = member.guild.systemChannel;
    if (!channel || !channel.isTextBased()) return;
    const perms = channel.permissionsFor(member.guild.members.me);
    if (!perms || !perms.has('SendMessages')) return;
    const embed = new EmbedBuilder()
      .setColor(${colorInt})
      .setTitle('¡Bienvenido/a, ' + member.user.username + '! 🎉')
      .setDescription('Ahora eres miembro de **' + member.guild.name + '**. Escribe /ayuda para ver lo que puedo hacer.')
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setFooter({ text: member.guild.name + ' • Miembros: ' + member.guild.memberCount })
      .setTimestamp();
    await channel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Error en bienvenida:', error);
  }
});
`;

  const levelCode = `
// ── Nivelación (XP por mensaje) ─────────────────────────────────
const xpCooldown = new Map();
client.on(Events.MessageCreate, async (message) => {
  if (!message.guild || message.author.bot) return;
  const ahora = Date.now();
  const ultimo = xpCooldown.get(message.author.id) || 0;
  if (ahora - ultimo < 60000) return;
  xpCooldown.set(message.author.id, ahora);
  try {
    const key = message.guild.id + ':' + message.author.id;
    const levels = loadData('levels.json', {});
    const entry = levels[key] && typeof levels[key].xp === 'number'
      ? levels[key]
      : { xp: 0, level: 0 };
    entry.xp += Math.floor(Math.random() * 11) + 5;
    const necesarios = 100 + entry.level * 50;
    let subio = false;
    if (entry.xp >= necesarios) {
      entry.xp -= necesarios;
      entry.level += 1;
      subio = true;
    }
    levels[key] = entry;
    saveData('levels.json', levels);
    if (subio) {
      const embed = new EmbedBuilder()
        .setColor(${colorInt})
        .setTitle('🎉 ¡Subiste al nivel ' + entry.level + '!')
        .setDescription(message.author.username + ' sigue así 🚀');
      await message.channel.send({ embeds: [embed] }).catch(() => {});
    }
  } catch (error) {
    console.error('Error de nivel:', error);
  }
});
`;

  const utilsRequire = hasLevel ? "const { loadData, saveData } = require('./utils');\n" : '';
  const welcomeBlock = hasWelcome ? welcomeCode : '';
  const levelBlock = hasLevel ? levelCode : '';

  return `/**
 * ${name} — ${tagline}
 * Bot generado con Max-IA · discord.js v14
 */
require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits, EmbedBuilder } = require('discord.js');
${utilsRequire}
const client = new Client({
  intents: [
${intentsText},
  ],
});

// ── Carga de comandos (slash) ──────────────────────────────────
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const mod = require(path.join(commandsPath, file));
  const lista = mod && Array.isArray(mod.commands) ? mod.commands : mod && mod.data ? [mod] : [];
  for (const command of lista) {
    if (command && command.data && command.execute) {
      client.commands.set(command.data.name, command);
    }
  }
}

client.once(Events.ClientReady, (readyClient) => {
  console.log('✅ Conectado como ' + readyClient.user.tag + ' — ' + client.commands.size + ' comandos cargados');
});

// ── Ejecución de comandos ──────────────────────────────────────
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction, client);
  } catch (error) {
    console.error('❌ Error en /' + interaction.commandName + ':', error);
    const payload = { content: '❌ Ocurrió un error inesperado al ejecutar el comando.', flags: 64 };
    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload);
      } else {
        await interaction.reply(payload);
      }
    } catch (err) {
      console.error('No se pudo enviar el mensaje de error:', err);
    }
  }
});
${welcomeBlock}
${levelBlock}
// ── Arranque ────────────────────────────────────────────────────
const token = process.env.BOT_TOKEN;
if (!token) {
  console.error('❌ Falta BOT_TOKEN. Copia .env.example a .env y pega tu token de Discord.');
  process.exit(1);
}

client.login(token).catch((error) => {
  console.error('❌ No se pudo conectar a Discord. Revisa tu BOT_TOKEN:', error.message);
  process.exit(1);
});
`;
}

function emitDeploy(ctx: EmitCtx): string {
  return `/**
 * Registra los comandos slash en Discord.
 * Uso: npm run deploy
 */
require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');

function resolveClientId() {
  if (process.env.CLIENT_ID && process.env.CLIENT_ID.trim()) {
    return process.env.CLIENT_ID.trim();
  }
  const token = process.env.BOT_TOKEN || '';
  const part = token.split('.')[0];
  if (!part) return null;
  if (/^\\d{10,25}$/.test(part)) return part;
  try {
    // El primer segmento del token es el ID de la aplicación en base64
    const decoded = Buffer.from(part, 'base64').toString('utf8');
    if (/^\\d{10,25}$/.test(decoded)) return decoded;
  } catch (error) {
    return null;
  }
  return null;
}

(async () => {
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.error('❌ Falta BOT_TOKEN en tu archivo .env');
    process.exit(1);
  }
  const clientId = resolveClientId();
  if (!clientId) {
    console.error('❌ No se pudo obtener el CLIENT_ID. Añade CLIENT_ID a tu archivo .env');
    process.exit(1);
  }

  const commands = [];
  const commandsPath = path.join(__dirname, 'commands');
  for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
    const command = require(path.join(commandsPath, file));
    if (command && command.commands) {
      for (const item of command.commands) {
        if (item.data) commands.push(item.data.toJSON());
      }
    } else if (command && command.data) {
      commands.push(command.data.toJSON());
    }
  }

  const rest = new REST({ version: '10' }).setToken(token);
  console.log('⏳ Registrando ' + commands.length + ' comandos en Discord…');
  await rest.put(Routes.applicationCommands(clientId), { body: commands });
  console.log('✅ ' + commands.length + ' comandos registrados correctamente.');
})().catch((error) => {
  console.error('❌ Error al registrar los comandos:', error);
  process.exit(1);
});
`;
}

function emitUtils(): string {
  return `const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.join(__dirname, 'data');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadData(file, fallback) {
  ensureDir();
  const filePath = path.join(DATA_DIR, file);
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    console.warn('⚠️ No se pudo leer ' + file + ', usando valores por defecto:', error.message);
    return fallback;
  }
}

function saveData(file, data) {
  ensureDir();
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), 'utf8');
}

function formatCoins(amount, lang) {
  const locale = lang === 'en' ? 'en-US' : 'es-ES';
  return new Intl.NumberFormat(locale).format(amount) + ' 🪙';
}

module.exports = { DATA_DIR, loadData, saveData, formatCoins };
`;
}

/* ============ README del bot ============ */

function emitReadme(ctx: EmitCtx & { styleLabel: string; inviteUrl: string; email: string }): string {
  const { lang, name, tagline, commands, inviteUrl, email } = ctx;
  const L = (es: string, en: string) => t(lang, es, en);
  const cmdLines = commands.map((c) => `| \`/${c.name}\` | ${c.description} | ${c.categoryLabel} |`);

  const lines: string[] = [
    `# ${name}`,
    '',
    `> ${tagline}`,
    '',
    L('Bot de Discord generado con **Max-IA**.', 'Discord bot generated with **Max-IA**.'),
    '',
    '## Requisitos',
    '',
    L('- Node.js 18 o superior', '- Node.js 18 or higher'),
    L('- Una aplicación en el [Discord Developer Portal](https://discord.com/developers/applications)', '- An application on the [Discord Developer Portal](https://discord.com/developers/applications)'),
    '',
    '## Puesta en marcha',
    '',
    L('1. **Crea la aplicación** en el Developer Portal → pestaña **Bot** → **Copy Token**.', '**Create the application** in the Developer Portal → **Bot** tab → **Copy Token**.'),
    L('2. **Configura el token**: copia `.env.example` a `.env` y pega tu token.', '**Set the token**: copy `.env.example` to `.env` and paste your token.'),
    ...(ctx.categories.includes('bienvenida')
      ? [L('3. **Activa el intent**: en la pestaña Bot, activa **Server Members Intent** (requerido para la bienvenida).', '3. **Enable the intent**: on the Bot tab, enable **Server Members Intent** (required for the welcome message).')]
      : []),
    L('4. **Instala dependencias**: `npm install`', '4. **Install dependencies**: `npm install`'),
    L('5. **Registra los comandos**: `npm run deploy`', '5. **Register commands**: `npm run deploy`'),
    L('6. **Arranca el bot**: `npm start`', '6. **Start the bot**: `npm start`'),
    L('7. **Invítalo** a tu servidor con este enlace (reemplaza `YOUR_CLIENT_ID`):', '7. **Invite it** to your server with this link (replace `YOUR_CLIENT_ID`):'),
    '',
    inviteUrl,
    '',
    '## Variables de entorno (`.env`)',
    '',
    '| Variable | Descripción |',
    '| --- | --- |',
    '| `BOT_TOKEN` | Token del bot (Developer Portal → Bot) |',
    '| `CLIENT_ID` | ID de la aplicación (opcional: se deduce del token) |',
    '| `AI_API_KEY` | Opcional: activa el comando `/preguntar` |',
    '| `AI_MODEL` | Opcional: modelo de IA (por defecto `gpt-4o-mini`) |',
    '',
    '## Comandos',
    '',
    '| Comando | Descripción | Categoría |',
    '| --- | --- | --- |',
    ...cmdLines,
    '',
    '## Notas',
    '',
    L('- **Nunca compartas tu token** ni subas el archivo `.env` a Git.', '- **Never share your token** and never commit your `.env` file.'),
    L('- Los datos (economía, niveles, advertencias) se guardan en la carpeta `data/`.', '- Data (economy, levels, warnings) is stored in the `data/` folder.'),
    L('- Este bot no crea cuentas ni registros en Discord: usa tu propia aplicación oficial.', '- This bot does not create Discord accounts or signups: it uses your own official application.'),
    '',
    email ? `Contacto: ${email}` : '',
    '',
    L('Generado con **Max-IA**.', 'Generated with **Max-IA**.'),
    '',
  ];
  return lines.filter((l, i) => l !== '' || lines[i - 1] !== '').join('\n');
}

/* ============ proyecto completo ============ */

const EMITTERS: Record<string, (ctx: EmitCtx) => string> = {
  utilidad: emitUtilidad,
  moderacion: emitModeracion,
  economia: emitEconomia,
  nivel: emitNivel,
  sorteos: emitSorteos,
  social: emitSocial,
  ia: emitIa,
};

function computeInviteUrl(categories: CategoryKey[]): string {
  const perms = new Set<string>();
  for (const cat of categories) {
    for (const p of CATEGORY_PERMISSIONS[cat] ?? []) perms.add(p);
  }
  let sum = 0n;
  for (const p of perms) sum += PERMISSION_VALUES[p] ?? 0n;
  return `https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=${sum}&scope=bot%20applications.commands`;
}

export function buildProject(input: BuildInput): BotSpec {
  const { style, language: lang, email = '', aiUsed = false } = input;
  const st = STYLES[style];

  let categories: CategoryKey[] = (input.categories ?? []).filter(isCategoryKey);
  if (categories.length < 2) categories = [...st.categories];
  categories = Array.from(new Set(categories)).slice(0, 5);
  if (!categories.includes('utilidad')) {
    categories = (['utilidad', ...categories] as CategoryKey[]).slice(0, 5);
  }

  const name = (input.name || 'MiBot').slice(0, 32);
  const tagline = input.tagline || st.taglines[lang][0];
  const description = input.description || tagline;
  const features = input.features && input.features.length >= 3 ? input.features : buildFeatures(categories, lang);

  // comandos (metadata para la UI)
  const commands: CommandMeta[] = [];
  for (const cat of CATEGORY_ORDER) {
    if (!categories.includes(cat)) continue;
    const def = CATEGORIES[cat];
    for (const c of def.commands) {
      commands.push({
        name: c.name,
        description: c.description[lang],
        category: cat,
        categoryLabel: def.label[lang],
        options: (c.options ?? []).map((o) => ({
          name: o.name,
          description: o.description[lang],
          type: o.type,
          required: Boolean(o.required),
        })),
        permissions: c.permissions,
      });
    }
  }

  // eventos
  const events: EventMeta[] = [
    { name: 'ready', description: t(lang, 'Conexión y carga de comandos', 'Connection and command loading') },
    { name: 'interactionCreate', description: t(lang, 'Ejecución de comandos slash', 'Slash command execution') },
  ];
  if (categories.includes('bienvenida')) {
    events.push({
      name: 'guildMemberAdd',
      description: t(lang, 'Saludo automático a nuevos miembros', 'Automatic greeting for new members'),
    });
  }
  if (categories.includes('nivel')) {
    events.push({
      name: 'messageCreate',
      description: t(lang, 'Sistema de XP por mensaje', 'XP-per-message system'),
    });
  }

  const logoSvg = buildLogo(name, st.palette);
  const embed = buildEmbed(name, tagline, style, lang, commands.length, st.palette);
  const inviteUrl = computeInviteUrl(categories);

  const ctx: EmitCtx = {
    lang,
    name,
    tagline,
    colorInt: hexInt(st.palette.primary),
    categories,
    commands,
  };

  // ── archivos ──
  const files: Record<string, string> = {};
  files['index.js'] = emitIndex(ctx);
  files['deploy-commands.js'] = emitDeploy(ctx);
  files['utils.js'] = emitUtils();

  for (const cat of categories) {
    const emitter = EMITTERS[cat];
    if (emitter) files[`commands/${cat}.js`] = emitter(ctx);
  }

  const slug = slugify(name);
  const pkg = {
    name: slug,
    version: '1.0.0',
    description: tagline,
    main: 'index.js',
    scripts: {
      start: 'node index.js',
      deploy: 'node deploy-commands.js',
    },
    engines: { node: '>=18' },
    keywords: ['discord-bot', style, ...categories],
    author: email || 'Max-IA',
    license: 'MIT',
    dependencies: {
      'discord.js': '^14.28.1',
      dotenv: '^16.4.5',
    },
  };
  files['package.json'] = `${JSON.stringify(pkg, null, 2)}\n`;

  files['.env.example'] = [
    '# Token de tu bot — Discord Developer Portal → Bot → Copy Token',
    'BOT_TOKEN=PEGA_AQUI_TU_TOKEN',
    '',
    '# ID de la aplicación (opcional: si lo dejas vacío se deduce del token)',
    'CLIENT_ID=',
    '',
    '# Opcional: clave para el comando /preguntar (IA)',
    'AI_API_KEY=',
    'AI_MODEL=gpt-4o-mini',
    '',
  ].join('\n');

  files['.gitignore'] = ['node_modules/', '.env', 'data/', '*.log', ''].join('\n');

  files['README.md'] = emitReadme({
    ...ctx,
    inviteUrl,
    email,
    styleLabel: st.label[lang],
  });

  files['LOGO.svg'] = logoSvg;

  // ── checklist ──
  const checklist: ChecklistSection[] = [
    {
      title: t(lang, '1. Crear la aplicación (oficial)', '1. Create the application (official)'),
      items: [
        t(
          lang,
          'Abre el Discord Developer Portal y pulsa "New Application": https://discord.com/developers/applications',
          'Open the Discord Developer Portal and click "New Application": https://discord.com/developers/applications',
        ),
        t(
          lang,
          'Pestaña Bot → Copy Token y pégalo en .env (nunca lo compartas).',
          'Bot tab → Copy Token and paste it into .env (never share it).',
        ),
        ...(categories.includes('bienvenida')
          ? [
              t(
                lang,
                'Pestaña Bot → activa "Server Members Intent" (necesario para la bienvenida).',
                'Bot tab → enable "Server Members Intent" (needed for the welcome message).',
              ),
            ]
          : []),
      ],
    },
    {
      title: t(lang, '2. Configurar y ejecutar', '2. Setup and run'),
      items: [
        t(lang, 'Descarga el proyecto (.zip) y extráelo.', 'Download the project (.zip) and extract it.'),
        t(lang, 'Copia .env.example a .env y pega tu token.', 'Copy .env.example to .env and paste your token.'),
        'npm install',
        'npm run deploy',
        'npm start',
      ],
    },
    {
      title: t(lang, '3. Invitar el bot', '3. Invite the bot'),
      items: [
        t(
          lang,
          'Abre la URL de invitación y reemplaza YOUR_CLIENT_ID por el ID de tu aplicación.',
          'Open the invite URL and replace YOUR_CLIENT_ID with your application ID.',
        ),
        t(lang, 'Scopes: bot y applications.commands.', 'Scopes: bot and applications.commands.'),
        t(lang, 'Elige tu servidor y autoriza.', 'Choose your server and authorize.'),
        t(lang, 'Escribe /ayuda en el chat para verificar.', 'Type /ayuda in chat to verify.'),
      ],
    },
  ];

  let lines = 0;
  for (const content of Object.values(files)) {
    lines += content.split('\n').length;
  }

  return {
    name,
    tagline,
    description,
    emoji: st.emoji,
    style,
    styleLabel: st.label[lang],
    language: lang,
    palette: st.palette,
    email,
    features,
    commands,
    events,
    logoSvg,
    embed,
    files,
    inviteUrl,
    checklist,
    stats: {
      commands: commands.length,
      files: Object.keys(files).length,
      categories: categories.length,
      lines,
    },
    aiUsed,
  };
}
