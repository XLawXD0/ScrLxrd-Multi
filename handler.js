import { smsg } from './lib/simple.js';
import { format } from 'util';
import { fileURLToPath } from 'url';
import path from 'path';
import { unwatchFile, watchFile } from 'fs';
import chalk from 'chalk';

const isNumber = x => typeof x === 'number' && !isNaN(x)

// ── Default RPG User Fields ──────────────────────────────────
function applyUserDefaults(user, conn, sender) {
  // Basic
  if (!isNumber(user.exp))        user.exp        = 0
  if (!isNumber(user.level))      user.level      = 0
  if (!isNumber(user.limit))      user.limit      = 100
  if (!isNumber(user.money))      user.money      = 0
  if (!isNumber(user.coin))       user.coin       = 0
  if (!isNumber(user.atm))        user.atm        = 0
  if (!isNumber(user.bank))       user.bank       = 0
  if (!isNumber(user.balance))    user.balance    = 0
  if (!isNumber(user.warn))       user.warn       = 0
  if (!('banned' in user))        user.banned     = false
  if (!isNumber(user.bannedTime)) user.bannedTime = 0
  if (!isNumber(user.afk))        user.afk        = -1
  if (!('afkReason' in user))     user.afkReason  = ''
  if (!('registered' in user))    user.registered = false
  if (!('name' in user))          user.name       = conn?.getName?.(sender) || sender
  if (!isNumber(user.age))        user.age        = -1
  if (!isNumber(user.regTime))    user.regTime    = -1
  if (!('premium' in user))       user.premium    = false
  if (!isNumber(user.premiumTime)) user.premiumTime = 0
  if (!('autolevelup' in user))   user.autolevelup = true
  if (!user.role)                 user.role       = 'Newbie ㋡'
  if (!user.job)                  user.job        = 'Pengangguran'
  if (!isNumber(user.jobexp))     user.jobexp     = 0
  if (!('jail' in user))          user.jail       = false
  if (!('penjara' in user))       user.penjara    = false
  if (!('dirawat' in user))       user.dirawat    = false

  // Stats RPG
  if (!isNumber(user.health))       user.health       = 100
  if (!isNumber(user.stamina))      user.stamina      = 100
  if (!isNumber(user.energi))       user.energi       = 100
  if (!isNumber(user.power))        user.power        = 100
  if (!isNumber(user.haus))         user.haus         = 100
  if (!isNumber(user.laper))        user.laper        = 100
  if (!isNumber(user.attack))       user.attack       = 0
  if (!isNumber(user.defense))      user.defense      = 0
  if (!isNumber(user.speed))        user.speed        = 0
  if (!isNumber(user.strenght))     user.strenght     = 0
  if (!isNumber(user.regeneration)) user.regeneration = 0

  // Skills & Korps (Demon Slayer style)
  if (!('skill' in user))      user.skill      = ''
  if (!('korps' in user))      user.korps      = ''
  if (!('korpsgrade' in user)) user.korpsgrade = ''
  if (!('breaths' in user))    user.breaths    = ''
  if (!('magic' in user))      user.magic      = ''
  if (!('demon' in user))      user.demon      = ''
  if (!isNumber(user.darahiblis))    user.darahiblis    = 0
  if (!isNumber(user.demonblood))    user.demonblood    = 0
  if (!isNumber(user.demonkill))     user.demonkill     = 0
  if (!isNumber(user.hashirakill))   user.hashirakill   = 0
  if (!isNumber(user.alldemonkill))  user.alldemonkill  = 0
  if (!isNumber(user.allhashirakill)) user.allhashirakill = 0

  // Items & Resources
  if (!isNumber(user.wood))     user.wood     = 0
  if (!isNumber(user.rock))     user.rock     = 0
  if (!isNumber(user.iron))     user.iron     = 0
  if (!isNumber(user.emas))     user.emas     = 0
  if (!isNumber(user.diamond))  user.diamond  = 0
  if (!isNumber(user.emerald))  user.emerald  = 0
  if (!isNumber(user.berlian))  user.berlian  = 0
  if (!isNumber(user.coal))     user.coal     = 0
  if (!isNumber(user.string))   user.string   = 0
  if (!isNumber(user.ramuan))   user.ramuan   = 0
  if (!isNumber(user.gems))     user.gems     = 0
  if (!isNumber(user.potion))   user.potion   = 0
  if (!isNumber(user.batu))     user.batu     = 0
  if (!isNumber(user.kayu))     user.kayu     = 0
  if (!isNumber(user.sampah))   user.sampah   = 0
  if (!isNumber(user.umpan))    user.umpan    = 0
  if (!isNumber(user.botol))    user.botol    = 0
  if (!isNumber(user.kardus))   user.kardus   = 0
  if (!isNumber(user.kaleng))   user.kaleng   = 0

  // Cards/Gacha
  if (!isNumber(user.common))    user.common    = 0
  if (!isNumber(user.uncommon))  user.uncommon  = 0
  if (!isNumber(user.mythic))    user.mythic    = 0
  if (!isNumber(user.legendary)) user.legendary = 0
  if (!isNumber(user.glory))     user.glory     = 0

  // Weapons & Durability
  const weapons = ['armor','weapon','sword','pickaxe','fishingrod','katana','bow','kapak','axe','pisau']
  for (let w of weapons) {
    if (!isNumber(user[w]))                   user[w]                   = 0
    if (!isNumber(user[w + 'durability']))    user[w + 'durability']    = 0
  }

  // Fishing results
  const fishItems = ['paus','kepiting','gurita','cumi','buntal','dory','lumba','lobster','hiu','udang','ikan','nila','bawal','lele','orca']
  for (let f of fishItems) if (!isNumber(user[f])) user[f] = 0

  // Hunting/Farm animals
  const animals = ['banteng','harimau','gajah','kambing','panda','buaya','kerbau','sapi','monyet','babihutan','babi','ayam']
  for (let a of animals) if (!isNumber(user[a])) user[a] = 0

  // Food items
  const foods = ['ayambakar','gulai','rendang','ayamgoreng','steak','ikanbakar','lelebakar','nilabakar','bawalbakar','udangbakar','pausbakar','kepitingbakar','sushi','roti','soda','vodka','ganja','bandage','apel','esteh']
  for (let f of foods) if (!isNumber(user[f])) user[f] = 0

  // Pets
  const pets = ['kucing','kuda','rubah','anjing','serigala','naga','phonix','griffin','centaur','kyubi']
  for (let p of pets) {
    if (!isNumber(user[p]))                     user[p]                     = 0
    if (!isNumber(user[p + 'lastclaim']))        user[p + 'lastclaim']        = 0
    if (!isNumber(user['anak' + p]))             user['anak' + p]             = 0
    if (!isNumber(user[p + 'exp']))              user[p + 'exp']              = 0
    if (!isNumber(user['makanan' + p]))          user['makanan' + p]          = 0
  }
  if (!isNumber(user.makananpet))  user.makananpet  = 0
  if (!isNumber(user.makananPet))  user.makananPet  = 0

  // Farming/Kebun
  const fruits = ['anggur','jeruk','semangka','mangga','stroberi','pisang']
  for (let fr of fruits) {
    if (!isNumber(user[fr]))             user[fr]             = 0
    if (!isNumber(user['bibit' + fr]))   user['bibit' + fr]   = 0
  }

  // Cooldowns
  const cooldowns = [
    'lastclaim','lastkerja','lastmancing','lastmining','lastadventure','lastberburu',
    'lastkill','lastfishing','lastdungeon','lastwar','lastduel','lastjb','lastrob',
    'lastngojek','lastngewe','lastgrab','lastberkebon','lastdagang','lasthourly',
    'lastweekly','lastmonthly','lastyearly','lastbossbattle','lastbansos','lastrampok',
    'lastngocok','lastturu','lastseen','lastSetStatus','lastgift','lastjualan',
    'lastnambang','lastnebang','lastmulung','lastmaling','lastbunuhi','lastbisnis',
    'lastberbisnis','lasthunt','lasthun','lastcodereg','lastIstigfar','lastlonte',
    'lastkoboy','lastdate','lasttambang','lastngepet','lasttaxi','lastyoutuber',
    'lastramuanclaim','lastgemclaim','lastpotionclaim','laststringclaim',
    'lastswordclaim','lastweaponclaim','lastironclaim','lastmancingclaim'
  ]
  for (let cd of cooldowns) if (!isNumber(user[cd])) user[cd] = 0

  // Misc RPG
  if (!isNumber(user.poin))      user.poin      = 0
  if (!isNumber(user.trofi))     user.trofi     = 0
  if (!user.rtrofi)              user.rtrofi    = 'Perunggu'
  if (!isNumber(user.followers)) user.followers = 0
  if (!('pasangan' in user))     user.pasangan  = ''
  if (!('sahabat' in user))      user.sahabat   = ''
  if (!('location' in user))     user.location  = 'Gubuk'
  if (!('waifu' in user))        user.waifu     = 'Belum Di Set'
  if (!('husbu' in user))        user.husbu     = 'Belum Di Set'
  if (!('titlein' in user))      user.titlein   = 'Belum Ada'
  if (!('ultah' in user))        user.ultah     = ''
  if (!('kingdom' in user))      user.kingdom   = false
  if (!isNumber(user.pancing))   user.pancing   = 0
  if (!isNumber(user.pancingan)) user.pancingan = 0
}

// ── Default Chat Fields ──────────────────────────────────────
function applyChatDefaults(chat) {
  if (!('isBanned' in chat))          chat.isBanned          = false
  if (!('welcome' in chat))           chat.welcome           = true
  if (!('detect' in chat))            chat.detect            = false
  if (!('mute' in chat))              chat.mute              = false
  if (!('delete' in chat))            chat.delete            = true
  if (!('antiLink' in chat))          chat.antiLink          = false
  if (!('antiLinknokick' in chat))    chat.antiLinknokick    = false
  if (!('antiSticker' in chat))       chat.antiSticker       = false
  if (!('viewonce' in chat))          chat.viewonce          = false
  if (!('antiToxic' in chat))         chat.antiToxic         = false
  if (!isNumber(chat.expired))        chat.expired           = 0
  if (!('listStr' in chat))           chat.listStr           = {}
  if (!('memgc' in chat))             chat.memgc             = {}
  if (!('sWelcome' in chat))          chat.sWelcome          = 'Hai, @user!\nSelamat datang di @subject\n\n@desc'
  if (!('sBye' in chat))              chat.sBye              = 'Selamat tinggal @user!'
  if (!('sPromote' in chat))          chat.sPromote          = ''
  if (!('sDemote' in chat))           chat.sDemote           = ''

  // ── Fitur RPG & Games (bisa di-on/off) ──────────────────
  if (!('rpg' in chat))               chat.rpg               = true   // on/off rpg di grup
  if (!('game' in chat))              chat.game              = true   // on/off game di grup

  // ── PremGrup: seisi grup dianggap premium ───────────────
  if (!('premgrup' in chat))          chat.premgrup          = false
  if (!isNumber(chat.premgrupTime))   chat.premgrupTime      = 0

  // Anti-link variants
  const antiLinks = ['ig','fb','twit','yt','tele','wame','all','tt']
  for (let al of antiLinks) {
    if (!(`antilink${al}` in chat))         chat[`antilink${al}`]         = false
    if (!(`antilink${al}nokick` in chat))   chat[`antilink${al}nokick`]   = false
  }
}

// ── Default memgc Fields ─────────────────────────────────────
function applyMemgcDefaults(memgc) {
  if (!('blacklist' in memgc))    memgc.blacklist    = false
  if (!('banned' in memgc))       memgc.banned       = false
  if (!isNumber(memgc.bannedTime)) memgc.bannedTime  = 0
  if (!isNumber(memgc.chat))      memgc.chat         = 0
  if (!isNumber(memgc.chatTotal)) memgc.chatTotal    = 0
  if (!isNumber(memgc.command))   memgc.command      = 0
  if (!isNumber(memgc.commandTotal)) memgc.commandTotal = 0
  if (!isNumber(memgc.lastseen)) memgc.lastseen      = 0
}

export async function handler(chatUpdate) {
  if (!chatUpdate) return
  this.pushMessage(chatUpdate.messages).catch(console.error)
  let m = chatUpdate.messages[chatUpdate.messages.length - 1]
  if (!m) return
  if (global.db.data == null) await global.loadDatabase()
  if (!global.db.data.orders) global.db.data.orders = {}

  try {
    m = smsg(this, m) || m
    if (!m) return
    m.exp   = 0
    m.limit = false

    if (m.sender.endsWith('@broadcast') || m.sender.endsWith('@newsletter')) return
    await (await import(`./lib/database.js?v=${Date.now()}`)).default(m, this)

    if (global.opts?.pconly && m.isGroup)  return
    if (global.opts?.gconly && !m.isGroup) return

    if (typeof m.text !== 'string') m.text = ''

    // ── Inisialisasi user data + RPG defaults ────────────────
    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {}
    let _userDb = global.db.data.users[m.sender]
    applyUserDefaults(_userDb, this, m.sender)

    // ── Inisialisasi chat data ───────────────────────────────
    if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
    let _chatDb = global.db.data.chats[m.chat]
    applyChatDefaults(_chatDb)

    // ── Inisialisasi memgc ───────────────────────────────────
    if (m.isGroup) {
      if (!_chatDb.memgc[m.sender]) _chatDb.memgc[m.sender] = {}
      applyMemgcDefaults(_chatDb.memgc[m.sender])
    }

    const isROwner = [conn.decodeJid(global.conn.user.id), ...global.owner.map(([number]) => number)]
      .map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net')
      .includes(m.sender)
    const isOwner  = isROwner || m.fromMe
    const isMods   = isOwner  || global.mods.map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender)

    // ── PremGrup: jika grup punya premgrupTime aktif, semua member dianggap premium ──
    const chatPremgrup = _chatDb.premgrup && _chatDb.premgrupTime > Date.now()
    const isPrems  = isROwner || _userDb.premiumTime > Date.now() || _userDb.premium || chatPremgrup

    if (!global.db.data.settings[this.user.jid].public && !isMods && !isOwner && !m.fromMe) return
    if (m.isBaileys) return
    m.exp += Math.ceil(Math.random() * 10)

    let usedPrefix
    let _user = global.db.data.users[m.sender]

    const groupMetadata  = (m.isGroup ? (conn.chats[m.chat] || {}).metadata || (await this.groupMetadata(m.chat).catch(() => null)) : {}) || {}
    const participants   = (m.isGroup ? groupMetadata.participants : []) || []
    const user           = (m.isGroup ? participants.find(u => conn.getJid(u.id) === m.sender) : {}) || {}
    const bot            = (m.isGroup ? participants.find(u => conn.getJid(u.id) == this.user.jid) : {}) || {}
    const isRAdmin       = user?.admin == 'superadmin' || false
    const isAdmin        = isRAdmin || user?.admin == 'admin' || false
    const isBotAdmin     = bot?.admin || false

    const ___dirname = path.join(path.dirname(fileURLToPath(import.meta.url)), './plugins')

    for (let name in global.plugins) {
      let plugin = global.plugins[name]
      if (!plugin) continue
      if (plugin.disabled) continue

      const __filename = path.join(___dirname, name)

      if (typeof plugin.all === 'function') {
        try {
          await plugin.all.call(this, m, { chatUpdate, __dirname: ___dirname, __filename })
        } catch (e) {
          console.error(e)
          for (let [jid] of global.owner.filter(([number, _, isDeveloper]) => isDeveloper && number)) {
            let data = (await conn.onWhatsApp(jid))[0] || {}
            if (data.exists) m.reply(`*Plugin:* ${name}\n*Sender:* ${m.sender}\n*Chat:* ${m.chat}\n*Command:* ${m.text}\n\n\`\`\`${format(e)}\`\`\``.trim(), data.jid)
          }
        }
      }

      if (plugin.tags?.includes('admin')) continue

      const str2Regex = str => str.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&')
      let _prefix = plugin.customPrefix ? plugin.customPrefix : conn.prefix ? conn.prefix : global.prefix
      let match = (
        _prefix instanceof RegExp
          ? [[_prefix.exec(m.text), _prefix]]
          : Array.isArray(_prefix)
            ? _prefix.map(p => { let re = p instanceof RegExp ? p : new RegExp(str2Regex(p)); return [re.exec(m.text), re] })
            : typeof _prefix === 'string'
              ? [[new RegExp(str2Regex(_prefix)).exec(m.text), new RegExp(str2Regex(_prefix))]]
              : [[[], new RegExp()]]
      ).find(p => p[1])

      if (typeof plugin.before === 'function') {
        if (await plugin.before.call(this, m, {
          match, conn: this, participants, groupMetadata, user, bot,
          isROwner, isOwner, isRAdmin, isAdmin, isBotAdmin, isPrems,
          chatPremgrup, chatUpdate, __dirname: ___dirname, __filename
        })) continue
      }

      if (typeof plugin !== 'function') continue
      if ((usedPrefix = (match[0] || '')[0])) {
        let noPrefix  = m.text.replace(usedPrefix, '')
        let [command, ...args] = noPrefix.trim().split` `.filter(v => v)
        args    = args || []
        let _args = noPrefix.trim().split` `.slice(1)
        let text  = _args.join` `
        command   = (command || '').toLowerCase()
        let fail  = plugin.fail || global.dfail

        let isAccept = plugin.command instanceof RegExp
          ? plugin.command.test(command)
          : Array.isArray(plugin.command)
            ? plugin.command.some(cmd => cmd instanceof RegExp ? cmd.test(command) : cmd === command)
            : typeof plugin.command === 'string'
              ? plugin.command === command
              : false

        if (!isAccept) continue
        m.plugin = name

        if (m.chat in global.db.data.chats || m.sender in global.db.data.users) {
          let chat = global.db.data.chats[m.chat]
          let user = global.db.data.users[m.sender]
          if (name != 'owner-unbanchat.js' && name != 'owner-exec.js' && name != 'owner-exec2.js' && name != 'tools-delete.js' && chat?.isBanned) return
          if (name != 'owner-unbanuser.js' && user?.banned) return

          // ── Blokir plugin RPG jika rpg=false di grup ────────
          if (m.isGroup && plugin.tags?.includes('rpg') && !_chatDb.rpg) {
            this.reply(m.chat, `❌ Fitur RPG di grup ini sedang *OFF*.\nAdmin bisa mengaktifkan dengan *.on rpg*`, m)
            continue
          }

          // ── Blokir plugin game jika game=false di grup ──────
          if (m.isGroup && plugin.tags?.includes('game') && !_chatDb.game) {
            this.reply(m.chat, `❌ Fitur Game di grup ini sedang *OFF*.\nAdmin bisa mengaktifkan dengan *.on game*`, m)
            continue
          }
        }

        if (plugin.rowner && plugin.owner && !(isROwner || isOwner)) { fail('owner', m, this); continue }
        if (plugin.rowner && !isROwner)  { fail('rowner', m, this);   continue }
        if (plugin.owner  && !isOwner)   { fail('owner', m, this);    continue }
        if (plugin.mods   && !isMods)    { fail('mods', m, this);     continue }
        if (plugin.premium && !isPrems)  { fail('premium', m, this);  continue }
        if (plugin.group  && !m.isGroup) { fail('group', m, this);    continue }
        else if (plugin.botAdmin && !isBotAdmin) { fail('botAdmin', m, this); continue }
        else if (plugin.admin && !isAdmin)       { fail('admin', m, this);    continue }
        if (plugin.private && m.isGroup) { fail('private', m, this);  continue }
        if (plugin.register == true && _user.registered == false) { fail('unreg', m, this); continue }

        m.isCommand = true
        let xp = 'exp' in plugin ? parseInt(plugin.exp) : 17
        if (xp > 200) m.reply('Ngecit -_-')
        else m.exp += xp

        if (!isPrems && plugin.limit && global.db.data.users[m.sender].limit < plugin.limit * 1) {
          this.reply(m.chat, `[❗] Limit anda habis, silahkan beli melalui *${usedPrefix}buy limit*`, m)
          continue
        }
        if (plugin.level > _user.level) {
          this.reply(m.chat, `[💬] Diperlukan level ${plugin.level} untuk menggunakan perintah ini\n*Level mu:* ${_user.level} 📊`, m)
          continue
        }

        let extra = {
          match, usedPrefix, noPrefix, _args, args, command, text,
          conn: this, participants, groupMetadata, user, bot,
          isROwner, isOwner, isRAdmin, isAdmin, isBotAdmin, isPrems,
          chatPremgrup, chatUpdate, __dirname: ___dirname, __filename
        }

        try {
          await plugin.call(this, m, extra)
          if (!isPrems) m.limit = m.limit || plugin.limit || false
        } catch (e) {
          m.error = e
          console.error(e)
          if (e) {
            let text = format(e)
            if (e.name)
              for (let [jid] of global.owner.filter(([number, _, isDeveloper]) => isDeveloper && number)) {
                let data = (await conn.onWhatsApp(jid))[0] || {}
                if (data.exists)
                  m.reply(`*🗂️ Plugin:* ${m.plugin}\n*👤 Sender:* ${m.sender}\n*💬 Chat:* ${m.chat}\n*💻 Command:* ${usedPrefix}${command} ${args.join(' ')}\n📄 *Error Logs:*\n\n\`\`\`${text}\`\`\``.trim(), data.jid)
              }
            m.reply(text)
          }
        } finally {
          if (typeof plugin.after === 'function') {
            try { await plugin.after.call(this, m, extra) } catch (e) { console.error(e) }
          }
          if (m.limit) m.reply(+m.limit + ' Limit terpakai ✔️')
        }
        break
      }
    }
  } catch (e) {
    console.error(e)
  } finally {
    let user, stats = global.db.data.stats
    if (m) {
      if (m.sender && (user = global.db.data.users[m.sender])) {
        user.exp   += m.exp
        user.limit -= m.limit * 1
      }
      let stat
      if (m.plugin) {
        let now = Date.now()
        if (m.plugin in stats) {
          stat = stats[m.plugin]
          if (!isNumber(stat.total))       stat.total       = 1
          if (!isNumber(stat.success))     stat.success     = m.error != null ? 0 : 1
          if (!isNumber(stat.last))        stat.last        = now
          if (!isNumber(stat.lastSuccess)) stat.lastSuccess = m.error != null ? 0 : now
        } else stat = stats[m.plugin] = {
          total: 1, success: m.error != null ? 0 : 1,
          last: now, lastSuccess: m.error != null ? 0 : now
        }
        stat.total += 1
        stat.last   = now
        if (m.error == null) { stat.success += 1; stat.lastSuccess = now }
      }
    }
    try {
      await (await import(`./lib/print.js`)).default(m, this)
    } catch (e) {
      console.log(m, m.quoted, e)
    }
    if (global.db.data.settings[this.user.jid]?.autoread) await conn.readMessages([m.key])
  }
}

export async function participantsUpdate({ id, participants, action, simulate = false }) {
  if (this.isInit && !simulate) return
  if (global.db.data == null) await loadDatabase()
  let chat = global.db.data.chats[id] || {}
  let text  = ''
  const groupMetadata = (conn.chats[id] || {}).metadata || (await this.groupMetadata(id))
  switch (action) {
    case 'add':
    case 'remove':
      if (chat.welcome) {
        for (let user of participants) {
          user = this.getJid(user?.phoneNumber || user.id)
          text = (action === 'add'
            ? chat.sWelcome || this.welcome || conn.welcome || 'Welcome, @user!'
            : chat.sBye    || this.bye     || conn.bye     || 'Bye, @user!')
            .replace('@user',    `@${user.split('@')[0]}`)
            .replace('@subject', this.getName(id))
            .replace('@desc',    groupMetadata.desc || '')
          this.sendMessage(id, {
            text,
            contextInfo: {
              mentionedJid: [user],
              externalAdReply: {
                title:                 action == 'add' ? '💌 WELCOME' : '🐾 BYE',
                body:                  action == 'add' ? 'Ada member baru nih!' : 'Sampai jumpa!',
                mediaType:             1,
                renderLargerThumbnail: true,
                thumbnail:             ''
              }
            }
          }, { ephemeralExpiration: groupMetadata.ephemeralDuration })
        }
      }
      break
    case 'promote':
    case 'demote':
      for (let users of participants) {
        let user = this.getJid(users?.phoneNumber || users.id)
        text = (action === 'promote'
          ? chat.sPromote || this.spromote || conn.spromote || '@user ```is now Admin```'
          : chat.sDemote  || this.sdemote  || conn.sdemote  || '@user ```is no longer Admin```')
          .replace('@user',    '@' + user.split('@')[0])
          .replace('@subject', this.getName(id))
          .replace('@desc',    groupMetadata.desc || '')
        if (chat.detect) this.sendMessage(id, { text, mentions: this.parseMention(text) })
      }
      break
  }
}

export async function groupsUpdate(groupsUpdate) {
  for (const groupUpdate of groupsUpdate) {
    const id = groupUpdate.id
    if (!id) continue
    let chats = global.db.data.chats[id], text = ''
    if (!chats?.detect) continue
    if (groupUpdate.desc)    text = (chats.sDesc    || this.sDesc    || conn.sDesc    || '```Description has been changed to```\n@desc').replace('@desc', groupUpdate.desc)
    if (groupUpdate.subject) text = (chats.sSubject || this.sSubject || conn.sSubject || '```Subject has been changed to```\n@subject').replace('@subject', groupUpdate.subject)
    if (groupUpdate.icon)    text = (chats.sIcon    || this.sIcon    || conn.sIcon    || '```Icon has been changed to```').replace('@icon', groupUpdate.icon)
    if (groupUpdate.revoke)  text = (chats.sRevoke  || this.sRevoke  || conn.sRevoke  || '```Group link has been changed to```\n@revoke').replace('@revoke', groupUpdate.revoke)
    if (!text) continue
    await this.sendMessage(id, { text, mentions: this.parseMention(text) })
  }
}

export async function deleteUpdate(message) {
  try {
    const { fromMe, id, participant } = message
    if (fromMe) return
    let msg  = this.serializeM(this.loadMessage(id))
    if (!msg) return
    let chat = global.db.data.chats[msg.chat]
    if (!chat?.delete) return
    await this.reply(msg.chat,
      `Terdeteksi @${participant.split`@`[0]} telah menghapus pesan\nUntuk mematikan fitur ini, ketik *.disable delete*`.trim(),
      msg, { mentions: [participant] }
    )
    this.copyNForward(msg.chat, msg).catch(e => console.log(e, msg))
  } catch (e) {
    console.error(e)
  }
}

global.dfail = (type, m, conn) => {
  const msg = {
    rowner:   () => conn.reply(m.chat, `Ara~ command ini hanya untuk developer bot`, m),
    owner:    () => conn.reply(m.chat, `Nee~ command ini khusus owner`, m),
    mods:     () => conn.reply(m.chat, `Hehe~ hanya moderator yang boleh pakai fitur ini`, m),
    premium:  () => conn.reply(m.chat, `Ups~ fitur ini khusus pengguna premium\nKetik *.order* untuk beli premium`, m),
    group:    () => conn.reply(m.chat, `Ara~ command ini cuma bisa dipakai di grup`, m),
    private:  () => conn.reply(m.chat, `Nee~ command ini hanya bisa dipakai di chat pribadi`, m),
    admin:    () => conn.reply(m.chat, `Hehe~ hanya admin grup yang boleh pakai fitur ini`, m),
    botAdmin: () => conn.reply(m.chat, `Ara~ jadikan aku admin dulu`, m),
    unreg:    () => conn.reply(m.chat, `Ara~ kamu belum terdaftar.\nDaftar dulu ya~\n*.daftar Nama.Umur*`, m),
  }[type]
  if (msg) msg()
}

let file = global.__filename(import.meta.url, true)
watchFile(file, async () => {
  unwatchFile(file)
  console.log(chalk.redBright("Update 'handler.js'"))
  if (global.reloadHandler) console.log(await global.reloadHandler())
})