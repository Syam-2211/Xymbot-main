const { cmd, commands } = require('../command'); // ✨ FIXED IMPORT ✨

// COMMAND: .catalogue
cmd({
    pattern: "catalogue",        
    desc: "Show my products",    
    category: "general",         
    react: "🛒",                 
    filename: __filename
},
async(conn, mek, m, { from, quoted, reply }) => {
    try {
        const text = `
🛒 *MY PRODUCT CATALOG* 🛒
══════════════════
1. 📚 *Azeva Education*
2. 🔐 *Base64 Decoder*
3. 🤖 *Custom Bot Setup*

*Reply with a number to buy!*
        `;

        // Send the image + text (Caption)
        await conn.sendMessage(from, { 
            image: { url: "https://files.catbox.moe/mev5cq.jpeg" }, 
            caption: text 
        }, { quoted: mek });

    } catch (e) {
        reply('*Error:* ' + e);
        console.log(e);
    }
});