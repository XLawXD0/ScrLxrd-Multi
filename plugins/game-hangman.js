import fetch from "node-fetch";

class HangmanGame {
constructor(id) {
this.sessionId = id;
this.guesses = [];
this.correctGuesses = [];
this.maxAttempts = 0;
this.currentStage = 0;
this.quest = {};
}

getRandomQuest = async () => {
    try {
        const res = await fetch(
          `${APIs.scrlxrd}/api/game/tebakkata?apikey=${APIKeys[APIs.scrlxrd]}`
        );
        const data = await res.json();

        if (!data.status || !data.result)
            throw new Error('Gagal mengambil soal');

        const selectedQuest = data.result;

        return {
            clue: selectedQuest.soal,
            quest: selectedQuest.jawaban.toLowerCase()
        };

    } catch (error) {
        console.error('Error fetching random quest:', error);
        throw new Error('Gagal mengambil kata dari API.');
    }
};

initializeGame = async () => {
    this.quest = await this.getRandomQuest();
    this.maxAttempts = this.quest.quest.length + 2;
};

displayBoard = () => {
    const stages = [

"========== |    | | | | | | ==========",
"========== |    | |   💀 | | | | ==========",
"========== |    | |   💀 |   | | | | ==========",
"========== |    | |   💀 |  /| | | | ==========",
"========== |    | |   💀 |  /|\\ | | | ==========",
"========== |    | |   💀 |  /|\\ |  / | | ==========",
"========== |    | |   💀 |  /|\\ |  / \\ | | =========="
];

    return `\`\`\`\n${stages[this.currentStage]}\n\`\`\`\n*Clue:* ${this.quest.clue}`;
};

displayWord = () =>
    this.quest.quest
    .split("")
    .map(char => this.guesses.includes(char) ? char : "__")
    .join(" ");

makeGuess = letter => {

    if (!this.isAlphabet(letter)) return 'invalid'

    letter = letter.toLowerCase()

    if (this.guesses.includes(letter))
        return 'repeat'

    this.guesses.push(letter)

    if (this.quest.quest.includes(letter)) {
        this.correctGuesses.push(letter)
    } else {
        this.currentStage++
    }

    return this.checkGameOver()
        ? 'over'
        : this.checkGameWin()
        ? 'win'
        : 'continue'
};

isAlphabet = letter => /^[a-zA-Z]$/.test(letter)

checkGameOver = () => this.currentStage >= this.maxAttempts

checkGameWin = () =>
    [...new Set(this.quest.quest)]
    .every(char => this.guesses.includes(char))

getHint = () => `*Hint:* ${this.quest.quest}`

}

let handler = async (m, { conn, usedPrefix, command, args }) => {

conn.hangman = conn.hangman || {}
let [action, inputs] = args

try {

    switch (action) {

        case 'start':

            if (conn.hangman[m.chat])
                return m.reply(
                  `Sesi Hangman sudah berlangsung.\nGunakan ${usedPrefix + command} end untuk mengakhiri.`
                )

            conn.hangman[m.chat] = new HangmanGame(m.sender)

            let game = conn.hangman[m.chat]

            await game.initializeGame()

            await m.reply(

`🎮 Hangman Game

${game.displayBoard()}

Tebakan Kata:
${game.displayWord()}

Gunakan:
${usedPrefix + command} guess a`
)

            break


        case 'guess':

            if (!conn.hangman[m.chat])
                return m.reply(
                  'Tidak ada sesi Hangman.\nGunakan start untuk memulai.'
                )

            if (!inputs)
                return m.reply(
                  `Contoh:\n${usedPrefix + command} guess a`
                )

            let g = conn.hangman[m.chat]
            let result = g.makeGuess(inputs)

            const messages = {

                invalid: 'Masukkan huruf yang valid.',

                repeat: 'Huruf sudah pernah ditebak.',

                continue:

`Huruf: ${g.guesses.join(", ")}

${g.displayBoard()}

${g.displayWord()}

Attempts Left: ${g.maxAttempts - g.currentStage}`,

                over:

`💀 Game Over!

Jawaban: ${g.quest.quest}`,

                win:

`🎉 Kamu menang!

Kata: ${g.quest.quest}`
}

            await m.reply(messages[result])

            if (result === 'over' || result === 'win')
                delete conn.hangman[m.chat]

            break


        case 'hint':

            if (!conn.hangman[m.chat])
                return m.reply(
                  'Tidak ada sesi Hangman.'
                )

            await m.reply(conn.hangman[m.chat].getHint())

            break


        case 'end':

            if (!conn.hangman[m.chat])
                return m.reply(
                  'Tidak ada sesi Hangman.'
                )

            delete conn.hangman[m.chat]

            await m.reply('Sesi Hangman diakhiri.')

            break


        case 'help':

            await m.reply(

`🎮 Hangman Commands

${usedPrefix + command} start
${usedPrefix + command} guess a
${usedPrefix + command} hint
${usedPrefix + command} end`
)

            break


        default:

            await m.reply(
              `Gunakan ${usedPrefix + command} help`
            )

    }

} catch (error) {

    console.error(error)

    await m.reply(
      'Terjadi kesalahan saat memproses permainan.'
    )

}

}

handler.command = handler.help = ['hangman']
handler.tags = ['game']
handler.group = true

export default handler