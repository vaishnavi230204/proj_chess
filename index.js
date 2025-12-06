const express = require ("express")
const http=require("http")
const {Chess}=require("chess.js")
const path = require("path");


const app=express();

const server=http.createServer(app);        //express giviong server to socket of Http
const { Server } = require("socket.io");
const io = new Server(server);

const chess=new Chess();
let player = {};
let currentPlayer="w";

app.set("view engine","ejs");
app.use(express.static(path.join(__dirname,"public")))

app.get("/",(req,res)=>{
    res.render("index",{title:"Chess Game"})
});

io.on("connection",function(uniqsocket){
    console.log("connected")


    if(!player.white){
        player.white=uniqsocket.id;
        uniqsocket.emit("playerRole","w");
    }
    else if(!player.black){
        player.black=uniqsocket.id;
        uniqsocket.emit("playerRole","b")
    }
    else{
        uniqsocket.emit("spectatorRole")
    }

    
    uniqsocket.on("disconnect",()=>{
        if(uniqsocket.id==player.white){
            delete player.white;
        }
        else if(uniqsocket.id==player.black){
            delete player.black;
        }
    })

    uniqsocket.on("move",(move)=>{
        try{
            if(chess.turn()==='w' && uniqsocket.id!==player.white)return;
            if(chess.turn()==='b' && uniqsocket.id!==player.black)return;

            const result=chess.move(move);
            if(result){currentPlayer=chess.turn();
                io.emit("move",move);
                io.emit("boardState",chess.fen())
            }
             if (chess.isCheckmate()) {
                const winner = chess.turn() === "w" ? "black" : "white";
                io.emit("gameOver", { winner, reason: "checkmate" });
                return;
            }



            // ⭐ STALEMATE / DRAW
            if (chess.isDraw() || chess.isStalemate()) {
                io.emit("gameOver", { winner: "none", reason: "draw" });
                return;
            }
            else{console.log("Invalid Move",move);
                uniqsocket.emit("Invalid Move",move);
            }

        }
        catch(err){
            uniqsocket.emit("Invalid Move ",move);
        }
    })

//     uniqsocket.on("chura",()=>{
//     console.log("Chura receriveds")
//     io.emit("chura papadi")
// })
// uniqsocket.on("disconnect",()=>[
//     console.log("disconnected")
// ])

})



server.listen(3000);