const { 
    default: makeWASocket, 
    useMultiFileAuthState, 
    DisconnectReason, 
    makeCacheableSignalKeyStore,
    downloadContentFromMessage // ✨ Added to process media!
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const qrcode = require("qrcode-terminal");
const fs = require("fs");
require('./config');

async function startBot() {
    console.log("Starting Bot...");
    const { state, saveCreds } = await useMultiFileAuthState('session');
    
    const conn = makeWASocket({
        logger: pino({ level: 'debug' }),
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" })),
        },
        browser: ["Syam-Bot", "Safari", "1.0.0"]
    });

    conn.ev.on('creds.update', saveCreds);

    // ✨ CUSTOM MEDIA DOWNLOADER ENGINE ✨ (Fixes .sticker and .tomp3)
    conn.downloadAndSaveMediaMessage = async (message, filename = 'temp_media') => {
        let type = Object.keys(message)[0];
        let msg = message[type];
        if (type === 'messageContextInfo') {
            type = Object.keys(message)[1];
            msg = message[type];
        }
        const stream = await downloadContentFromMessage(msg, type.replace('Message', ''));
        let buffer = Buffer.from([]);
        for await(const chunk of stream) { buffer = Buffer.concat([buffer, chunk]); }
        const ext = type === 'imageMessage' ? '.jpg' : type === 'videoMessage' ? '.mp4' : type === 'audioMessage' ? '.mp3' : '.bin';
        const path = `./${filename}${ext}`;
        fs.writeFileSync(path, buffer);
        return path;
    };

    conn.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr, pairingCode } = update; // Add pairingCode here
    
    // Add this block to support Pairing Codes
    if (pairingCode) {
        console.log('🔗 Pairing Code: ' + pairingCode);
    }

    if (qr) {
        console.log('📸 Scan the QR code below:');
        qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
        const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
        if (shouldReconnect) startBot();
    } else if (connection === 'open') {
        console.log('✅ Connected!');
    }
});
    conn.ev.on('messages.upsert', async (chatUpdate) => {
        try {
            const m = chatUpdate.messages[0];
            if (!m.message || m.key.fromMe) return;

            // --- GLOBAL HELPERS ---
            m.chat = m.key.remoteJid;
            m.sender = m.key.participant || m.key.remoteJid;
            m.reply = (text) => conn.sendMessage(m.chat, { text: text }, { quoted: m });

            const body = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
            
            // ✨ DYNAMIC PREFIX ENGINE ✨
            if (!global.db.data.settings) global.db.data.settings = { prefix: '.' };
            const prefix = global.db.data.settings.prefix;
            
            if (!body.startsWith(prefix)) return; // Checks the database for the active prefix

            const args = body.slice(prefix.length).trim().split(/ +/);
            const command = args.shift().toLowerCase();

            // --- PLUGIN LOADER ---
            const { commands } = require('./command');
            const pluginFiles = fs.readdirSync('./plugins');
            
            for (const file of pluginFiles) {
                if (file.endsWith('.js')) require(`./plugins/${file}`);
            }

            // Load module.exports plugins (admin, owner, setprefix)
            for (const file of pluginFiles) {
                if (file.endsWith('.js')) {
                    const plugin = require(`./plugins/${file}`);
                    if (plugin.command) {
                        const isCommand = Array.isArray(plugin.command) ? plugin.command.includes(command) : (plugin.command instanceof RegExp ? plugin.command.test(command) : plugin.command === command);
                        if (isCommand) {
                            await plugin(m, { conn, args, usedPrefix: prefix, command, isOwner: m.sender.includes('919947121619') });
                        }
                    }
                }
            }

            // Load cmd() plugins (menu, ai, video, tiktok)
            if (commands && commands.length > 0) {
                for (const cmd of commands) {
                    const isMatch = cmd.pattern === command || (cmd.alias && cmd.alias.includes(command));
                    if (isMatch) {
                        await cmd.function(conn, m, m, {
                            from: m.chat, quoted: m.message?.extendedTextMessage || m.message?.imageMessage || m.message?.videoMessage ? m : null,
                            body: body, isCmd: true, command: command, args: args, q: args.join(" "),
                            isGroup: m.chat.endsWith('@g.us'), sender: m.sender, reply: m.reply
                        });
                    }
                }
            }
        } catch (err) { console.error("Handler Error:", err); }
    }); 
} 

startBot();