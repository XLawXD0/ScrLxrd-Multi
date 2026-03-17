let handler = async (m, { conn, text }) => {
    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = { money: 0, exp: 0, lastngewe: 0 }
    let user = global.db.data.users[m.sender];
    
    let timers = (7200000 - (Date.now() - (user.lastngewe || 0)));
    if (timers > 0) {
        conn.reply(m.chat, `Silahkan Menunggu Selama *${clockString(timers)}* lagi untuk melakukan *Ewe-paksa* kembali`, m);
        return;
    }

    let targetId;
    if (m.mentionedJid[0]) {
        targetId = m.mentionedJid[0]; 
    } else if (m.quoted) {
        targetId = m.quoted.sender; 
    } else if (text) {
        let nomor = text.replace(/[^0-9]/g, '');
        if (nomor.length > 8) targetId = nomor + '@s.whatsapp.net';
    }

    if (!targetId) {
        conn.reply(m.chat, 'Tag atau reply orang yang ingin kamu "ewe-paksa"!', m);
        return;
    }

    if (m.sender === targetId) {
        conn.reply(m.chat, 'Tidak bisa melakukan itu pada diri sendiri!', m);
        return;
    }

    if (!global.db.data.users[targetId]) {
        global.db.data.users[targetId] = { money: 0, exp: 0, lastngewe: 0 }
    }
    let targetUser = global.db.data.users[targetId];

    let randomaku1 = Math.floor(Math.random() * 500000); 
    let randomaku2 = Math.floor(Math.random() * 5000);   
    let hadiahTarget = Math.floor(randomaku1);          
    let expTarget = Math.floor(randomaku2);             
    
    let name = conn.getName(m.sender);
    let targetName = conn.getName(targetId);

    let dimas = `👙 kamu paksa\n     ${targetName} buka baju🤭`.trim();
    let dimas2 = `🥵💦 sszz Ahhhh.....`.trim();
    let dimas3 = `🥵Ahhhh, Sakitttt!! >////< \n 💦Crotttt..... \n  💦Crottt lagi`.trim();
    let dimas4 = `🥵💦💦Ahhhhhh😫`.trim();

    let hsl = `
*—[ Hasil Ewe Paksa @${m.sender.split('@')[0]} ]—*
Pelaku: ${name}
Korban: @${targetId.split('@')[0]}
➤ 💰 Uang = [ ${randomaku1} ]
➤ ✨ Exp = [ ${randomaku2} ]
➤ 😍 Order Selesai = +1

*—[ Hadiah untuk @${targetId.split('@')[0]} ]—*
➤ 💰 Uang = [ ${hadiahTarget} ]
➤ ✨ Exp = [ ${expTarget} ]
`.trim();

    let { key } = await conn.sendMessage(m.chat, { text: '🤭mulai ewe paksa..' });

    setTimeout(async () => { await conn.sendMessage(m.chat, { text: dimas, edit: key }) }, 3000);
    setTimeout(async () => { await conn.sendMessage(m.chat, { text: dimas2, edit: key }) }, 8000);
    setTimeout(async () => { await conn.sendMessage(m.chat, { text: dimas3, edit: key }) }, 13000);
    setTimeout(async () => { await conn.sendMessage(m.chat, { text: dimas4, edit: key }) }, 18000);
    setTimeout(async () => { 
        await conn.sendMessage(m.chat, { text: hsl, edit: key, mentions: [m.sender, targetId] }) 
    }, 23000);

    user.money += randomaku1;
    user.exp += randomaku2;
    user.lastngewe = Date.now();
    targetUser.money += hadiahTarget;
    targetUser.exp += expTarget;
};

handler.help = ['ewe-paksa @tag'];
handler.tags = ['fun'];
handler.command = /^(ewe-paksa)$/i;
handler.group = true;

export default handler;

function clockString(ms) {
    let h = Math.floor(ms / 3600000);
    let m = Math.floor((ms % 3600000) / 60000);
    let s = Math.floor((ms % 60000) / 1000);
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
}