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

function gameStarts() {
    if (usernameInput.value === '') {
        alert('Please enter a username to begin')
    } else {
        gameScreen.style.display = 'flex'
        homeScreen.style.display = 'none'
    }
}

function rollDice() {
    let randomDice = Math.floor(Math.random() * 6 + 1)

    socket.emit('rollDice', {
        name: usernameInput.value,
        diceRoll: randomDice
    })
}

socket.on('newRoll', (data) => {
    let rollLi = document.createElement('li')
    rollLi.textContent = data

    diceRollsUl.appendChild(rollLi)
    diceRollsUl.scrollTop = diceRollsUl.scrollHeight
})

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

socket.on('newMessage', (data) => {
    let messageLi = document.createElement('li')
    messageLi.textContent = data.name + ': ' + data.message
    messageBoxUl.appendChild(messageLi)
    messageBoxUl.scrollTop = messageBoxUl.scrollHeight
})

rollDiceBtn.addEventListener('click', rollDice)
startGameBtn.addEventListener('click', gameStarts)
