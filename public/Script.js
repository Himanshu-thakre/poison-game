
// Major divs on pages
const playerNameInput = document.querySelector("#name");
const leftBtn = document.querySelector("#left");
const rightBtn = document.querySelector("#right");
const character = document.querySelector("#character");
const createBtn = document.querySelector("#create");
const joinBtn = document.querySelector("#join");
const p1 = document.querySelector("#p1");
const p2 = document.querySelector("#p2");
const displayCode = document.querySelector("#room-code");
const roomCodeInput = document.querySelector("#input-roomcode");
const enterBtn = document.querySelector("#submit");
const message = document.querySelector("#message");
const player1 = document.querySelector("#name1");
const player2 = document.querySelector("#name2");
const avatar1 = document.querySelector("#avatar1");
const avatar2 = document.querySelector("#avatar2");
const updates = document.querySelector(".updates");
const poisonedConter = document.querySelector("#poisoned-counter");
const turnMessage = document.querySelector("#turn");
const boardBtn1 = document.querySelectorAll(".board1 button");
const board1 = document.querySelector(".board1");
const instruction = document.querySelector("#instrction");
const poisonBtn = document.querySelector("#poison-btn");
const poisoned = document.querySelector("#poisoned");
const poisoning = document.querySelector("#poisoning");
const poisonAudio = new Audio("rsc/poisoned.mp3");
const ateAudio = new Audio("rsc/ate.mp3");
const gameOverWindow = document.querySelector(".game-over-window");
const gameOverMessage = document.querySelector("#game-over-message");
const winner = document.querySelector("#winner");
const gameOverBtn = document.querySelector("#game-over-btn");
const lifeBase = document.querySelector(".life");
const life1 = document.querySelector("#life1");
const life2 = document.querySelector("#life2");
const boardMessage = document.querySelector(".board-message");
const change = document.querySelector("#change");



// Index page functionalities
let playerAvatar = 1;
function leftFunc() {
    if (playerAvatar == 1) {
        playerAvatar = 3;
        character.style.backgroundImage = `url('./rsc/avatar${playerAvatar}.png')`;
        sessionStorage.setItem("avatar", playerAvatar);
    } else {
        playerAvatar = playerAvatar - 1;
        character.style.backgroundImage = `url('./rsc/avatar${playerAvatar}.png')`;
        sessionStorage.setItem("avatar", playerAvatar);
    }
}
function rightFunc() {
    if (playerAvatar == 3) {
        playerAvatar = 1;
        character.style.backgroundImage = `url('./rsc/avatar${playerAvatar}.png')`;
        sessionStorage.setItem("avatar", playerAvatar);
    } else {
        playerAvatar = playerAvatar + 1;
        character.style.backgroundImage = `url('./rsc/avatar${playerAvatar}.png')`;
        sessionStorage.setItem("avatar", playerAvatar);
    }
}
if (character) {
    leftBtn.addEventListener("click", leftFunc);
    rightBtn.addEventListener("click", rightFunc);
}

function createRoom() {
    if (!playerNameInput.value) {
        document.documentElement.style.setProperty("--placeholder-color", "red");
    } else {
        const playerName = playerNameInput.value.toUpperCase();
        sessionStorage.setItem("player", playerName);
        sessionStorage.setItem("id", 1);
        const avatar = (sessionStorage.getItem("avatar") == undefined) ? 1 : Number(sessionStorage.getItem("avatar"));
        const call = async () => {
            let roomCode;
            const res = await fetch("https://poison-game.onrender.com/api/create-room", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ id: 1, playerName, avatar })
            });
            await res.json()
                .then(data => {
                    roomCode = data.roomCode;
                    sessionStorage.setItem("roomCode", roomCode);
                    sessionStorage.setItem("avatar", 1);
                    window.location.href = data.redirect;
                });
        };
        call();
    }
}
if (createBtn) {
    createBtn.addEventListener("click", createRoom);
};

function joinRoom() {
    if (!playerNameInput.value) {
        document.documentElement.style.setProperty("--placeholder-color", "red");
    } else {
        const playerName = playerNameInput.value.toUpperCase();
        sessionStorage.setItem("player", playerName);
        window.location.href = "/join-room.html";
    }
};
if (joinBtn) {
    joinBtn.addEventListener("click", joinRoom);
};


// join room page fuctionalities
function enter() {
    const roomCode = roomCodeInput.value.toUpperCase();
    const playerName = sessionStorage.getItem("player");
    const avatar = (sessionStorage.getItem("avatar") == undefined) ? 1 : Number(sessionStorage.getItem("avatar"));
    sessionStorage.setItem("roomCode", roomCode);
    sessionStorage.setItem("id", 2);
    const call = async () => {
        const res = await fetch("https://poison-game.onrender.com/api/join-room", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: 2, playerName, avatar, roomCode })
        });
        await res.json().then(data => {
            sessionStorage.setItem("avatar", 1);
            if (data.roomcode == roomCode) {
                window.location.replace("/create-room.html");
            } else {
                roomCodeInput.value = "";
                document.documentElement.style.setProperty("--placeholder-color1", "red");
            }
        });
    };

    call();
};
if (enterBtn) {
    enterBtn.addEventListener("click", enter);
};


// create room page functionalities
if (message) {
    const roomCode = sessionStorage.getItem("roomCode");
    displayCode.textContent = `ROOM CODE: ${roomCode}`;

    const call = async () => {
        const res = await fetch("https://poison-game.onrender.com/api/room-info", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ roomCode })
        });
        await res.json().then(data => {
            p1.textContent = `1.${data.players[0][1]}`;
            if (data.players.length == 2) {
                p2.textContent = `2.${data.players[1][1]}`;
                message.textContent = "DONE";
                message.style.color = "lightgreen";
                clearInterval(joinInterval);
                setTimeout(() => {
                    window.location.replace(`/game.html?${roomCode}`);
                }, 1500);
            };
        });
    };

    call();
    let joinInterval = setInterval(() => {
        call();
    }, 2500);
}


// game page functionalities
if (player1) {
    const roomCode = sessionStorage.getItem("roomCode");
    const id = sessionStorage.getItem("id");
    const player = sessionStorage.getItem("player");
    let turn;
    let poisonedList = ['empty', "empty", "empty"];
    let poisonedConterNum = 0;
    let checkInterval1;
    let atePoisonedCount1 = 0;
    let atePoisonedCount2 = 0;
    let viewInterval2, viewInterval1;
    let game, fetchingView1 = false, fetchingView2 = false, fetchingCheckTurn1 = false, fetchingCheckTurn2 = false, fetching = false;


    lifeBase.style.display = "none";
    for (let i = 1; i <= 3; i++) {
        const heart = document.createElement("img");
        heart.src = "./rsc/heart.png";
        heart.style.height = "3vh";
        heart.style.width = "3vh";
        life1.append(heart);
        life2.append(heart.cloneNode(true));
    }

    function changeLife(j, life) {
        if (j < 3) {
            life.textContent = "";
            for (let i = 1; i <= j; i++) {
                const heart = document.createElement("img");
                heart.src = "./rsc/heart.png";
                heart.style.height = "3vh";
                heart.style.width = "3vh";
                life.append(heart);
            }
        }
    }

    function changeView(message) {
        change.textContent = message;
        change.style.display = "flex";
        boardMessage.style.display = "flex";
        setTimeout(() => {
            boardMessage.style.display = "none";
        }, 1500);
    }

    async function call() {
        const res = await fetch("https://poison-game.onrender.com/api/room-info", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ roomCode })
        });
        await res.json().then(data => {
            if (data.roomcode == roomCode) {
                player1.textContent = data.players[0][1];
                player2.textContent = data.players[1][1];
                avatar1.style.backgroundImage = `url('./rsc/avatar${data.players[0][2]}.png')`;
                avatar2.style.backgroundImage = `url('./rsc/avatar${data.players[1][2]}.png')`;
            } else {
                window.location.replace("/Index.html");
            }
        })
    };
    call();

    // const blob = new Blob([JSON.stringify({ id, roomCode })], { type: "application/json" });
    // window.addEventListener("pagehide", () => {
    //     window.location.replace("/Index.html");
    //     navigator.sendBeacon("https://poison-game.onrender.com/api/expire-room", blob);
    // });

    window.addEventListener("pagehide", (event) => {

    const blob = new Blob(
        [JSON.stringify({ id, roomCode })],
        { type: "application/json" }
    );

    const result = navigator.sendBeacon(
        "https://poison-game.onrender.com/api/expire-room",
        blob
    );

    console.log("Beacon queued:", result);
});

    async function update() {
        const res = await fetch("https://poison-game.onrender.com/api/update", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ roomCode, id, poisonedList })
        });
    }

    async function view1() {

        if (fetchingView1) return;

        fetchingView1 = true;

        try {
            const res = await fetch("https://poison-game.onrender.com/api/room-info", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ roomCode })
            });
            await res.json().then(data => {
                if (data.turn) {
                    console.log("viewing...");
                    let count = 0;
                    for (let i = 0; i < data.moves2.length; i++) {
                        if (data.poisoned1.includes(data.moves2[i])) {
                            count += 1;
                            boardBtn1[data.moves2[i]].style.backgroundImage = "url('./rsc/poison.png')";
                            changeLife(3 - count, life2);
                        } else {
                            changeLife(3 - count, life2);
                            boardBtn1[data.moves2[i]].style.backgroundImage = "url('./rsc/eaten.png')";
                        }
                    }

                    if (count == 3) {
                        console.log("game over");
                        clearInterval(viewInterval1);
                        gameOverWindow.style.display = "flex";
                        gameOverMessage.textContent = "Mar Gaya Opponent :>";
                        winner.textContent = `WINNER: ${data.players[0][1]}`;
                        gameOverBtn.addEventListener("click", () => {
                            location.reload();
                        });
                    }

                    if (data.turn == 1) {
                        clearInterval(viewInterval1);
                        setTimeout(() => {
                            boardBtn1.forEach(btn => {
                                btn.disabled = false;
                                btn.style.backgroundImage = "url('./rsc/samosa.png')";
                            });

                            let count = 0;
                            for (let i = 0; i < data.moves1.length; i++) {
                                boardBtn1[data.moves1[i]].disabled = true;
                                if (data.poisoned2.includes(data.moves1[i])) {
                                    count += 1;
                                    boardBtn1[data.moves1[i]].style.backgroundImage = "url('./rsc/poison.png')";
                                    changeLife(3 - count, life1);
                                } else {
                                    changeLife(3 - count, life1);
                                    boardBtn1[data.moves1[i]].style.backgroundImage = "url('./rsc/eaten.png')";
                                }
                            }
                            navigator.vibrate([250, 100, 250]);
                            game();
                        }, 1000);
                    }
                } else {
                    console.log("[WINNER: player1], player2 left");
                    clearInterval(viewInterval1);
                    gameOverWindow.style.display = "flex";
                    gameOverMessage.textContent = "Opponent Dar Gaya";
                    winner.textContent = `WINNER: ${player}`;
                    gameOverBtn.addEventListener("click", () => {
                        location.reload();
                    });
                }
            })
        } catch (error) {
            console.log(error);
        } finally {
            fetchingView1 = false;
        }
    }

    async function view2() {

        if (fetchingView2) return;

        fetchingView2 = true;

        try {
            const res = await fetch("https://poison-game.onrender.com/api/room-info", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ roomCode })
            });
            await res.json().then(data => {
                if (data.turn) {
                    console.log("viewing...");
                    let count = 0;
                    for (let i = 0; i < data.moves1.length; i++) {
                        if (data.poisoned2.includes(data.moves1[i])) {
                            count += 1;
                            boardBtn1[data.moves1[i]].style.backgroundImage = "url('./rsc/poison.png')";
                            changeLife(3 - count, life1);

                        } else {
                            changeLife(3 - count, life1);

                            boardBtn1[data.moves1[i]].style.backgroundImage = "url('./rsc/eaten.png')";
                        }
                    }

                    if (count == 3) {
                        console.log("game over");
                        clearInterval(viewInterval1);
                        gameOverWindow.style.display = "flex";
                        gameOverMessage.textContent = "Mar Gaya Opponent :>";
                        winner.textContent = `WINNER: ${data.players[1][1]}`;
                        gameOverBtn.addEventListener("click", () => {
                            location.reload();
                        });
                    }

                    if (data.turn == 2) {
                        clearInterval(viewInterval2);
                        setTimeout(() => {
                            boardBtn1.forEach(btn => {
                                btn.disabled = false;
                                btn.style.backgroundImage = "url('./rsc/samosa.png')";
                            });

                            let count = 0;
                            for (let i = 0; i < data.moves2.length; i++) {
                                boardBtn1[data.moves2[i]].disabled = true;
                                if (data.poisoned1.includes(data.moves2[i])) {
                                    count += 1;
                                    boardBtn1[data.moves2[i]].style.backgroundImage = "url('./rsc/poison.png')";
                                    changeLife(3 - count, life2);

                                } else {
                                    changeLife(3 - count, life2);

                                    boardBtn1[data.moves2[i]].style.backgroundImage = "url('./rsc/eaten.png')";
                                }
                            }
                            navigator.vibrate([250, 100, 250]);
                            game();
                        }, 1000);
                    }
                } else {
                    console.log("[WINNER: player2], player1 left");
                    clearInterval(viewInterval2);
                    gameOverWindow.style.display = "flex";
                    gameOverMessage.textContent = "Opponent Dar Gaya";
                    winner.textContent = `WINNER: ${player}`;
                    gameOverBtn.addEventListener("click", () => {
                        location.reload();
                    });
                }
            })
        } catch (error) {
            console.log(error);
        } finally {
            fetchingView2 = false;
        }
    }

    async function noteMove(move) {
        const res = await fetch("https://poison-game.onrender.com/api/move", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id, roomCode, move })
        });
    }

    async function checkTurn1() {

        if (fetchingCheckTurn1) return;

        fetchingCheckTurn1 = true;

        try {
            const res = await fetch("https://poison-game.onrender.com/api/room-info", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ roomCode })
            });
            await res.json().then(data => {
                if (data.turn == 1) {
                    clearInterval(checkInterval1);
                    boardBtn1.forEach(btn => {
                        btn.style.backgroundImage = "url('./rsc/samosa.png')";
                    });
                    navigator.vibrate([250, 100, 250]);
                    game();
                }
            })
        } catch (error) {
            console.log(error);
        } finally {
            fetchingCheckTurn1 = false;
        }

    }

    async function click(i) {

        if (fetching) return;

        fetching = true;

        try {
            const res = await fetch("https://poison-game.onrender.com/api/room-info", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ roomCode })
            });
            await res.json().then(data => {
                if (data.turn) {
                    if (data.turn == 1) {
                        if (data.poisoned2.includes(i)) {
                            atePoisonedCount1 += 1;
                            boardBtn1[i].style.backgroundImage = "url('./rsc/poison.png')";
                            poisonAudio.play();
                            changeLife(3 - atePoisonedCount1, life1);
                            noteMove(i);
                            setTimeout(() => {
                                changeView("Opponent's View");
                                poisoned.style.display = "none";
                                view1();
                                viewInterval1 = setInterval(() => {
                                    view1();
                                }, 1700);
                                if (atePoisonedCount1 == 3) {
                                    console.log('game over');
                                    clearInterval(viewInterval1);
                                    gameOverWindow.style.display = "flex";
                                    gameOverMessage.textContent = "Sorry Bhai, Har Gaya Tu";
                                    winner.textContent = `WINNER: ${data.players[1][1]}`;
                                    gameOverBtn.addEventListener("click", () => {
                                        location.reload();
                                    });
                                }
                                boardBtn1.forEach(btn => {
                                    btn.disabled = true;
                                    btn.style.backgroundImage = "url('./rsc/samosa.png')";
                                });
                            }, 800);
                        } else {
                            boardBtn1[i].style.backgroundImage = "url('./rsc/eaten.png')";
                            ateAudio.play();
                            noteMove(i);
                            setTimeout(() => {
                                changeView("Opponent's View");
                                poisoned.style.display = "none";
                                view1();
                                viewInterval1 = setInterval(() => {
                                    view1();
                                }, 1700);
                                boardBtn1.forEach(btn => {
                                    btn.disabled = true;
                                    btn.style.backgroundImage = "url('./rsc/samosa.png')";
                                });
                            }, 800);
                        }
                    } else {
                        if (data.poisoned1.includes(i)) {
                            atePoisonedCount2 += 1;
                            boardBtn1[i].style.backgroundImage = "url('./rsc/poison.png')";
                            poisonAudio.play();
                            changeLife(3 - atePoisonedCount2, life2);
                            noteMove(i);
                            setTimeout(() => {
                                changeView("Opponent's View");
                                poisoned.style.display = "none";
                                view2();
                                viewInterval2 = setInterval(() => {
                                    view2();
                                }, 1700);
                                if (atePoisonedCount2 == 3) {
                                    console.log('game over');
                                    clearInterval(viewInterval2);
                                    gameOverWindow.style.display = "flex";
                                    gameOverMessage.textContent = "Sorry Bhai, Har Gaya Tu";
                                    winner.textContent = `WINNER: ${data.players[0][1]}`;
                                    gameOverBtn.addEventListener("click", () => {
                                        location.reload();
                                    });
                                }
                                boardBtn1.forEach(btn => {
                                    btn.disabled = true;
                                    btn.style.backgroundImage = "url('./rsc/samosa.png')";
                                });
                            }, 800);
                        } else {
                            boardBtn1[i].style.backgroundImage = "url('./rsc/eaten.png')";
                            ateAudio.play();
                            noteMove(i);
                            setTimeout(() => {
                                changeView("Opponent's View");
                                poisoned.style.display = "none";
                                view2();
                                viewInterval2 = setInterval(() => {
                                    view2();
                                }, 1700);
                                boardBtn1.forEach(btn => {
                                    btn.disabled = true;
                                    btn.style.backgroundImage = "url('./rsc/samosa.png')";
                                });
                            }, 800);
                        }
                    }
                } else {
                    if (id == 1) {
                        console.log("[WINNER: player1], player2 left");
                        gameOverWindow.style.display = "flex";
                        gameOverMessage.textContent = "Opponent Dar Gaya";
                        winner.textContent = `WINNER: ${player}`;
                        gameOverBtn.addEventListener("click", () => {
                            location.reload();
                        });
                    } else {
                        console.log("[WINNER: player2], player1 left");
                        gameOverWindow.style.display = "flex";
                        gameOverMessage.textContent = "Opponent Dar Gaya";
                        winner.textContent = `WINNER: ${player}`;
                        gameOverBtn.addEventListener("click", () => {
                            location.reload();
                        });
                    }
                }
            })
        } catch (error) {
            console.error(error);
        } finally {
            fetching = false;
        }
    }

    game = () => {
        turnMessage.style.display = "block";
        turnMessage.textContent = "TAP SAMOSA TO ATE IT";
        poisoned.style.display = "flex";
        for (let i = 0; i <= boardBtn1.length - 1; i++) {
            boardBtn1[i].onclick = () => {
                boardBtn1.forEach(btn => {
                    btn.disabled = true;
                });
                click(i);
            }
        }
    }

    function poisonFunc() {

        poisoning.style.visibility = "visible";
        for (let i = 0; i <= boardBtn1.length - 1; i++) {
            boardBtn1[i].onclick = () => {
                if (poisonedList.includes(i)) {
                    poisonedConterNum -= 1;
                    boardBtn1[i].style.backgroundImage = "url('./rsc/samosa.png')";;
                    poisonedConter.textContent = `POISONED: ${poisonedConterNum}`;
                    poisonedList.splice(poisonedList.indexOf(i), 1);
                    poisonedList.push("empty");
                } else {
                    if (poisonedList.includes("empty")) {
                        poisonedConterNum += 1;
                        boardBtn1[i].style.backgroundImage = "url('./rsc/poison.png')";
                        poisonedConter.textContent = `POISONED: ${poisonedConterNum}`;
                        poisonedList.splice(poisonedList.indexOf("empty"), 1);
                        poisonedList.push(i);
                    } else {
                        instruction.textContent = "MAXIMUM POISONED";
                        setTimeout(() => {
                            instruction.textContent = "";
                        }, 2000);
                    };
                };
            };
        };
        poisonBtn.addEventListener("click", () => {
            if (poisonedList.includes("empty")) {
                instruction.textContent = "POISON MORE SAMOSA";
                setTimeout(() => {
                    instruction.textContent = "";
                }, 2000);
            } else {
                if (turn == 2) {
                    boardBtn1.forEach(btn => {
                        btn.disabled = true;
                        btn.style.backgroundImage = "url('./rsc/samosa.png')";
                    });
                    poisonBtn.style.display = "none";
                    lifeBase.style.display = "flex";
                    poisoned.style.justifyContent = "normal";
                    updates.style.marginTop = "1rem";
                    poisoning.style.display = "none";
                    changeView("Opponent's View");
                    viewInterval2 = setInterval(() => {
                        view2();
                    }, 1500);
                } else {
                    lifeBase.style.display = "flex";
                    poisoning.style.display = "none";
                    turnMessage.textContent = "WAIT...\nOPPONENT IS POISONING SAMOSA";
                    poisoned.style.justifyContent = "normal";
                    updates.style.marginTop = "1rem";
                    poisoned.style.display = "flex";
                    poisonBtn.style.display = "none";
                    checkInterval1 = setInterval(() => {
                        checkTurn1();
                    }, 3000);
                }
                update();
            };
        });
    };

    let checkInterval2;
    async function checkTurn2() {

        if (fetchingCheckTurn2) return;

        fetchingCheckTurn2 = true;

        try {
            const res = await fetch("https://poison-game.onrender.com/api/room-info", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ roomCode })
            });
            await res.json().then(data => {
                if (data.turn == 2) {
                    turn = data.turn;
                    clearInterval(checkInterval2);
                    poisoning.style.display = "flex";
                    poisoned.style.display = "none";
                    poisonBtn.style.display = "block";
                    navigator.vibrate([250, 100, 250]);
                    poisonFunc();
                }
            })
        } catch (error) {
            console.log(error);
        } finally {
            fetchingCheckTurn2 = false;
        }
    }

    if (id == 1) {
        board1.style.display = "flex";
        poisonFunc();
    } else {
        board1.style.display = "flex";
        poisoning.style.display = "none";
        turnMessage.textContent = "WAIT...\nOPPONENT IS POISONING SAMOSA";
        poisoned.style.display = "flex";
        poisoned.style.justifyContent = "normal";
        updates.style.marginTop = "1rem";
        poisonBtn.style.display = "none";
        checkInterval2 = setInterval(() => {
            checkTurn2();
        }, 3000);
    }
}







