const { cmd, commands } = require('../command');

cmd({
    pattern: "catalog",
    alias: ["catlog", "products", "store"],
    react: "🛍️",
    desc: "View the official product catalog",
    category: "general",
    filename: __filename
},
async(conn, mek, m, { from, quoted, reply }) => {
    try {
        // --- YOUR CUSTOM CATALOG TEXT ---
        const catalogText = `
🛍️ *🕊🦋⃝♥⃝ѕиєнα🍁♥⃝🦋⃝🕊 OFFICIAL STORE* 🛍️
═══════════════════════

Welcome to the premium catalog! 🌟

📦 *ITEM 1: Premium Bot Setup*
┠ Description: Get your own custom WhatsApp bot.
┠ Price: Contact Owner
┕ Status: ✅ Available

📦 *ITEM 2: Base Decoder/Encoder Pro*
┠ Description: Advanced developer tools.
┠ Price: Free
┕ Status: ✅ Available

📦 *ITEM 3: bot related Materials*
┠ Description: Study guides and premium resources.
┠ Price: Contact Owner
┕ Status: ✅ Available

═══════════════════════
👑 *Owner:* 🤍⃞𝄟ꪶ𝐒͢ʏ᪳ᴀ͓ᴍ͎ ͢𝐒ᴇ͓ꪳʀ͎𖦻⃞🍓
💬 *Reply with the item name to inquire!*
`;

        // Send the catalog with a beautiful banner image
        await conn.sendMessage(from, { 
            image: { url: "https://files.catbox.moe/nbn8w8.jpeg" }, // You can change this image link!
            caption: catalogText 
        }, { quoted: mek });

    } catch (e) {
        console.log(e);
        reply('❌ Error loading the catalog. Please try again later.');
    }
});