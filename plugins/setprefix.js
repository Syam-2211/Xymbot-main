let handler = async (m, { conn, args, isOwner }) => {
    // 1. Security check
    if (!isOwner) return m.reply('❌ Only the Owner can change the prefix!');
    
    // 2. Check if user provided a new symbol
    if (!args[0]) return m.reply(`⚠️ Please provide a new prefix!\n\n*Example:*\n.setprefix !\n.setprefix ?\n.setprefix #`);
    
    // 3. Save the new prefix to the database
    if (!global.db.data.settings) global.db.data.settings = {};
    global.db.data.settings.prefix = args[0];
    
    // 4. Confirm the change
    m.reply(`✅ Success! The bot's prefix has been changed to: *${args[0]}*\n\nTry it out by sending: *${args[0]}menu*`);
};

handler.help = ['setprefix <symbol>'];
handler.tags = ['owner'];
handler.command = /^(setprefix|prefix)$/i;

module.exports = handler;