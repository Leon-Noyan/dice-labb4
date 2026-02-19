const socket = io()
// starta spelet
const startGameBtn = document.getElementById('start-game-btn')
const gameScreen = document.getElementById('game-screen')
const homeScreen = document.getElementById('home-screen')

// spela spelet
const rollDiceBtn = document.getElementById('roll-dice-btn')
const diceRollsUl = document.getElementById('dice-rolls-ul')

// chat
const messageInput = document.getElementById('message-input')
const sendBtn = document.getElementById('send-btn')
const messageBoxUl = document.getElementById('message-box-ul')
const form = document.getElementById('form')

// övrigt
const usernameInput = document.getElementById('nameInput')

// starta spel funktion
function gameStarts() {
  // kollar om användarnamn finns
    if (usernameInput.value === '') {
        alert('Please enter a username to begin')
    } else {
      // visar spelet
        gameScreen.style.display = 'flex'
        homeScreen.style.display = 'none'
    }
}

// funktion för att generera kast
function rollDice() {
    let randomDice = Math.floor(Math.random() * 6 + 1)
    // skickar kast till server
    socket.emit('rollDice', {
        name: usernameInput.value,
        diceRoll: randomDice
    })
}
// Lyssnar efter kast från server
socket.on('newRoll', (data) => {
    let rollLi = document.createElement('li')
    rollLi.textContent = data

    diceRollsUl.appendChild(rollLi)
    // automatisk scroll
    diceRollsUl.scrollTop = diceRollsUl.scrollHeight
})

// Lyssnar efter submit från form
form.addEventListener('submit', function (event) {
    event.preventDefault()

    if (messageInput.value) {
        socket.emit('messages', {
            name: usernameInput.value,
            message: messageInput.value
        })
        messageInput.value = ''
    }
})
// Lyssnar efter meddelanden från server
socket.on('newMessage', (data) => {
    let messageLi = document.createElement('li')
    messageLi.textContent = data.name + ': ' + data.message
    messageBoxUl.appendChild(messageLi)
    messageBoxUl.scrollTop = messageBoxUl.scrollHeight
})

// event listeners för knappar
rollDiceBtn.addEventListener('click', rollDice)
startGameBtn.addEventListener('click', gameStarts)
