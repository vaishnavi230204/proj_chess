const socket = io();
const chess = new Chess();
const boardElement = document.querySelector(".chessBoard")

let drag = null;
let sourseSq = null;
let playerRole = null;
let draggedPiece = null;


const renderBoard = () => {

    const board = chess.board();
    boardElement.innerHTML = "";
    board.forEach((row, rowindex) => {
        row.forEach((square, squareindex) => {

            const sqrele = document.createElement("div");
            sqrele.classList.add("square", (rowindex + squareindex) % 2 === 0 ? "light" : "dark")
            sqrele.dataset.row = rowindex;
            sqrele.dataset.col = squareindex;

            if (square) {
                const pieceEle = document.createElement("div");
                pieceEle.classList.add(
                    "piece", square.color === "w" ? "white" : "black"
                );

                pieceEle.innerText = getPieceUnicode(square);
                pieceEle.draggable = playerRole === square.color;

                pieceEle.addEventListener("dragstart", (e) => {
                    if (pieceEle.draggable) {
                        draggedPiece = pieceEle;
                        sourseSq = { row: rowindex, col: squareindex }
                        e.dataTransfer.setData("text/plain", "")
                    }
                })

                pieceEle.addEventListener("dragend", (e) => {
                    draggedPiece = null;
                    sourseSq = null;
                })

                sqrele.appendChild(pieceEle);
            }


            sqrele.addEventListener("dragover", (e) => {
                e.preventDefault();
            })

            sqrele.addEventListener("drop", (e) => {
                e.preventDefault();
                if (draggedPiece) {
                    const targetSource = {
                        row: parseInt(sqrele.dataset.row),
                        col: parseInt(sqrele.dataset.col),

                    }
                handelMove(sourseSq, targetSource);
                }
            })
            boardElement.appendChild(sqrele);

        })

    })
    if(playerRole==='b'){
        boardElement.classList.add("flipped")
    }
    else{
        boardElement.classList.remove("flipped")
    }
}

const handelMove = (source,target) => {
    const move = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion: 'q'
    }
    socket.emit("move",move);
}

const getPieceUnicode = (piece) => {
    const unicodePieces = {
        k: "♔",
        q: "♕",
        r: "♖",
        b: "♗",
        n: "♘",
        p: "♙"
       
    };

    return unicodePieces[piece.type] || "";
}

socket.on("playerRole", (role) => {
    playerRole = role;
    renderBoard();
})

socket.on("spectatorRole", () => {
    playerRole = null;
    renderBoard();
})
socket.on("boardState", (fen) => {
    chess.load(fen);
    renderBoard();
})
socket.on("move", (move) => {
    chess.move(move);
    renderBoard();
})
socket.on("gameOver", ({ winner, reason }) => {
    if (winner === "none") {
        alert("Game Draw! (" + reason + ")");
    } else {
        alert(`Game Over! ${winner.toUpperCase()} won by ${reason}`);
    }
});

renderBoard();