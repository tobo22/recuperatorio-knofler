// script.js

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// MENU
const menu = document.getElementById("menu");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const maxPointsInput = document.getElementById("maxPoints");

// UI
const scoreBlueEl = document.getElementById("scoreBlue");
const scoreRedEl = document.getElementById("scoreRed");
const mensaje = document.getElementById("mensaje");

// MOBILE
const btnBlue = document.getElementById("btnBlue");
const btnRed = document.getElementById("btnRed");

// CANVAS
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", ()=>{

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

// GAME STATE
let gameStarted = false;
let gameOver = false;

let maxPoints = 5;

// ARRAYS
const disparos = [];
const cajas = [];

// START
startBtn.addEventListener("click", ()=>{

  maxPoints = parseInt(maxPointsInput.value) || 5;

  menu.style.display = "none";

  gameStarted = true;
});

// RESTART
restartBtn.addEventListener("click", ()=>{

  location.reload();
});

// CLASE NAVE
class Nave{

  constructor(x,y,color){

    this.x = x;
    this.y = y;

    this.angle = 0;

    this.radius = 25;

    this.speed = 7;

    this.color = color;

    this.score = 0;

    this.moving = false;

    this.shootPower = false;
    this.shootTimer = 0;
    this.autoShootCooldown = 0;

    this.hitFlash = 0;
  }

  update(){

    // GIRAR SOLO SI NO AVANZA
    if(!this.moving){

      this.angle += 0.04;
    }

    // AVANZAR
    if(this.moving){

      this.avanzar();
    }

    // DISPAROS
    if(this.shootPower){

      this.autoShootCooldown--;

      if(this.autoShootCooldown <= 0){

        disparos.push(

          new Bala(
            this.x,
            this.y,
            this.angle,
            this.color,
            this
          )
        );

        this.autoShootCooldown = 12;
      }

      this.shootTimer--;

      if(this.shootTimer <= 0){

        this.shootPower = false;
      }
    }

    // EFECTO HIT
    if(this.hitFlash > 0){

      this.hitFlash--;
    }
  }

  avanzar(){

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // WRAP
    if(this.x < 0) this.x = canvas.width;
    if(this.x > canvas.width) this.x = 0;

    if(this.y < 0) this.y = canvas.height;
    if(this.y > canvas.height) this.y = 0;
  }

  draw(){

    ctx.save();

    ctx.translate(this.x, this.y);

    ctx.rotate(this.angle);

    let currentColor = this.color;

    // TITILAR
    if(this.hitFlash > 0){

      if(Math.floor(this.hitFlash / 3) % 2 === 0){

        currentColor = "yellow";
      }
    }

    // POWER
    if(this.shootPower){

      ctx.shadowBlur = 20;
      ctx.shadowColor = "yellow";
    }

    ctx.beginPath();

    ctx.moveTo(30,0);
    ctx.lineTo(-20,-15);
    ctx.lineTo(-10,0);
    ctx.lineTo(-20,15);

    ctx.closePath();

    ctx.fillStyle = currentColor;

    ctx.fill();

    ctx.restore();
  }
}

// BALA
class Bala{

  constructor(x,y,angle,color,owner){

    this.x = x;
    this.y = y;

    this.angle = angle;

    this.speed = 10;

    this.radius = 5;

    this.color = color;

    this.owner = owner;
  }

  update(){

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
  }

  draw(){

    ctx.beginPath();

    ctx.arc(
      this.x,
      this.y,
      this.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = this.color;

    ctx.fill();
  }
}

// CAJA
class Caja{

  constructor(){

    this.size = 30;

    this.x =
    Math.random() *
    (canvas.width - this.size);

    this.y =
    Math.random() *
    (canvas.height - this.size);
  }

  draw(){

    ctx.fillStyle = "gold";

    ctx.fillRect(
      this.x,
      this.y,
      this.size,
      this.size
    );

    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;

    ctx.strokeRect(
      this.x,
      this.y,
      this.size,
      this.size
    );
  }
}

// NAVES
const azul = new Nave(
  200,
  canvas.height/2,
  "#4da6ff"
);

const roja = new Nave(
  canvas.width - 200,
  canvas.height/2,
  "#ff5a5a"
);

// DISTANCIA
function distancia(x1,y1,x2,y2){

  return Math.hypot(
    x2 - x1,
    y2 - y1
  );
}

// GANAR
function ganar(nombre){

  gameOver = true;

  azul.moving = false;
  roja.moving = false;

  mensaje.innerText =
  nombre + " GANÓ";

  restartBtn.style.display = "block";
}

// GENERAR CAJAS
function spawnCaja(){

  // MAXIMO 3
  if(cajas.length < 3){

    cajas.push(new Caja());
  }
}

setInterval(spawnCaja, 4000);

// CONTROLES PC
document.addEventListener("keydown",(e)=>{

  if(!gameStarted || gameOver) return;

  if(e.repeat) return;

  if(e.key.toLowerCase() === "w"){

    azul.moving = true;
  }

  if(e.key.toLowerCase() === "p"){

    roja.moving = true;
  }
});

document.addEventListener("keyup",(e)=>{

  if(!gameStarted || gameOver) return;

  if(e.key.toLowerCase() === "w"){

    azul.moving = false;
  }

  if(e.key.toLowerCase() === "p"){

    roja.moving = false;
  }
});

// MOBILE
btnBlue.addEventListener("touchstart",(e)=>{

  if(!gameStarted || gameOver) return;

  e.preventDefault();

  azul.moving = true;
});

btnBlue.addEventListener("touchend",()=>{

  azul.moving = false;
});

btnRed.addEventListener("touchstart",(e)=>{

  if(!gameStarted || gameOver) return;

  e.preventDefault();

  roja.moving = true;
});

btnRed.addEventListener("touchend",()=>{

  roja.moving = false;
});

// LOOP
function gameLoop(){

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  if(!gameStarted){

    requestAnimationFrame(gameLoop);

    return;
  }

  azul.update();
  roja.update();

  azul.draw();
  roja.draw();

  // CAJAS
  cajas.forEach((caja, i)=>{

    caja.draw();

    // AZUL
    if(
      distancia(
        azul.x,
        azul.y,
        caja.x + caja.size/2,
        caja.y + caja.size/2
      ) < 40
    ){

      azul.shootPower = true;
      azul.shootTimer = 300;

      cajas.splice(i,1);
    }

    // ROJA
    if(
      distancia(
        roja.x,
        roja.y,
        caja.x + caja.size/2,
        caja.y + caja.size/2
      ) < 40
    ){

      roja.shootPower = true;
      roja.shootTimer = 300;

      cajas.splice(i,1);
    }

  });

  // BALAS
  disparos.forEach((bala, i)=>{

    bala.update();
    bala.draw();

    // HIT AZUL
    if(

      bala.owner !== azul &&

      distancia(
        bala.x,
        bala.y,
        azul.x,
        azul.y
      ) < azul.radius
    ){

      roja.score++;

      scoreRedEl.innerText =
      roja.score;

      azul.hitFlash = 24;

      disparos.splice(i,1);

      if(roja.score >= maxPoints){

        ganar("ROJO");
      }
    }

    // HIT ROJA
    if(

      bala.owner !== roja &&

      distancia(
        bala.x,
        bala.y,
        roja.x,
        roja.y
      ) < roja.radius
    ){

      azul.score++;

      scoreBlueEl.innerText =
      azul.score;

      roja.hitFlash = 24;

      disparos.splice(i,1);

      if(azul.score >= maxPoints){

        ganar("AZUL");
      }
    }

  });

  requestAnimationFrame(gameLoop);
}

gameLoop();