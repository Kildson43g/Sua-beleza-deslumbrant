/* =========================================
   ELEMENTOS DO SITE
========================================= */

const intro = document.getElementById("intro");
const revealButton = document.getElementById("revealButton");

const portraitSection = document.getElementById("portraitSection");
const portraitCanvas = document.getElementById("portraitCanvas");
const ctx = portraitCanvas.getContext("2d");

const finalMessage = document.getElementById("finalMessage");
const againButton = document.getElementById("againButton");

const backgroundCanvas = document.getElementById("backgroundCanvas");
const bgCtx = backgroundCanvas.getContext("2d");


/* =========================================
   CONFIGURAÇÕES
========================================= */

const IMAGE_PATH = "IMG-20261120-WA0169.jpg";

const characters = [
    ".", ":", "-", "=", "+", "*", "#", "%",
    "@", "♡", "♥", "P", "Y", "E", "T", "R", "A"
];

let particles = [];

let imageLoaded = false;
let revealed = false;

let animationFrame = null;
let backgroundFrame = null;

let revealStartTime = 0;

let image = new Image();


/* =========================================
   CARREGAMENTO DA FOTO
========================================= */

image.onload = function () {

    imageLoaded = true;

    preparePortrait();

    revealButton.innerHTML = 'Olha só <span>♡</span>';

};

image.onerror = function () {

    imageLoaded = false;

    revealButton.innerHTML = "Foto não carregou";

    revealButton.style.opacity = "0.6";

    console.error(
        "Erro ao carregar a foto. " +
        "Confira o nome do arquivo no GitHub."
    );

};

image.src = IMAGE_PATH;


/* =========================================
   DIMENSIONAMENTO DOS CANVAS
========================================= */

function resizeCanvas() {

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    const rect = portraitCanvas.getBoundingClientRect();

    portraitCanvas.width = rect.width * dpr;
    portraitCanvas.height = rect.height * dpr;

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

    resizeBackground();

    if (imageLoaded && !revealed) {
        preparePortrait();
    }

}


/* =========================================
   PREPARAR O RETRATO
========================================= */

function preparePortrait() {

    if (!imageLoaded) return;

    const rect = portraitCanvas.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    if (width === 0 || height === 0) return;


    const tempCanvas = document.createElement("canvas");

    const tempCtx = tempCanvas.getContext("2d");

    tempCanvas.width = Math.floor(width);
    tempCanvas.height = Math.floor(height);


    /*
       Ajustar a foto sem distorcer
    */

    const imageRatio = image.width / image.height;
    const canvasRatio = width / height;

    let drawWidth;
    let drawHeight;

    if (imageRatio > canvasRatio) {

        drawWidth = width * 0.95;
        drawHeight = drawWidth / imageRatio;

    } else {

        drawHeight = height * 0.95;
        drawWidth = drawHeight * imageRatio;

    }


    const drawX = (width - drawWidth) / 2;
    const drawY = (height - drawHeight) / 2;


    tempCtx.drawImage(
        image,
        drawX,
        drawY,
        drawWidth,
        drawHeight
    );


    const pixels = tempCtx.getImageData(
        0,
        0,
        tempCanvas.width,
        tempCanvas.height
    );


    particles = [];


    /*
       Espaçamento entre caracteres.
       Menor = retrato mais detalhado,
       mas exige mais processamento.
    */

    const step = 5;


    for (let y = 0; y < height; y += step) {

        for (let x = 0; x < width; x += step) {

            const px = Math.floor(x);
            const py = Math.floor(y);

            const index =
                (py * tempCanvas.width + px) * 4;


            const r = pixels.data[index];
            const g = pixels.data[index + 1];
            const b = pixels.data[index + 2];
            const alpha = pixels.data[index + 3];


            if (alpha < 80) continue;


            /*
               Luminosidade
            */

            const brightness =
                (r * 0.299 +
                 g * 0.587 +
                 b * 0.114) / 255;


            const charIndex = Math.floor(
                brightness * (characters.length - 1)
            );

            const character = characters[charIndex];


            /*
               Paleta de cores
            */

            let color;

            if (brightness < 0.20) {

                color = "#65172f";

            } else if (brightness < 0.40) {

                color = "#9c2852";

            } else if (brightness < 0.60) {

                color = "#d45c8b";

            } else if (brightness < 0.80) {

                color = "#f3b6d1";

            } else {

                color = "#fff2f8";

            }


            /*
               Destino do caractere
            */

            const targetX = x - width / 2;
            const targetY = y - height / 2;


            /*
               Posição inicial espalhada
            */

            const startX =
                (Math.random() - 0.5) * width * 2.5;

            const startY =
                (Math.random() - 0.5) * height * 2.5;


            particles.push({

                x: startX,
                y: startY,

                targetX: targetX,
                targetY: targetY,

                vx: 0,
                vy: 0,

                character: character,
                color: color,
                brightness: brightness,

                size: step * (
                    0.8 + Math.random() * 0.4
                ),

                delay: Math.random() * 1.3,

                settled: false

            });

        }

    }

}


/* =========================================
   REVELAR A FOTO
========================================= */

function revealPortrait() {

    if (revealed) return;


    if (!imageLoaded) {

        revealButton.innerHTML = "Carregando foto...";

        return;

    }


    revealed = true;

    revealStartTime = performance.now();


    intro.style.opacity = "0";

    intro.style.transform = "translateY(-20px)";


    setTimeout(function () {

        intro.style.display = "none";

        portraitSection.classList.add("visible");


        preparePortrait();


        /*
           Começar animação
        */

        animateParticles();


        /*
           Mostrar frase após a formação
        */

        setTimeout(function () {

            finalMessage.classList.add("visible");

        }, 5200);


        /*
           Liberar botão de replay
        */

        setTimeout(function () {

            againButton.classList.add("visible");

        }, 7500);

    }, 1000);

}


/* =========================================
   ANIMAÇÃO DAS PARTÍCULAS
========================================= */

function animateParticles() {

    cancelAnimationFrame(animationFrame);


    const rect = portraitCanvas.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;


    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    /*
       Centralizar retrato
    */

    ctx.save();

    ctx.translate(
        width / 2,
        height / 2
    );


    const elapsed =
        (performance.now() - revealStartTime) / 1000;


    for (const p of particles) {


        /*
           Entrada escalonada
        */

        if (elapsed < p.delay) {
            continue;
        }


        /*
           Movimento até o destino
        */

        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;


        p.vx += dx * 0.025;
        p.vy += dy * 0.025;

        p.vx *= 0.82;
        p.vy *= 0.82;

        p.x += p.vx;
        p.y += p.vy;


        /*
           Quando chegam ao destino
        */

        if (
            Math.abs(dx) < 0.5 &&
            Math.abs(dy) < 0.5
        ) {

            p.settled = true;

        }


        /*
           Brilho pulsante
        */

        const pulse =
            0.82 +
            Math.sin(
                performance.now() / 1000 +
                p.targetX * 0.02
            ) * 0.18;


        ctx.globalAlpha = pulse;

        ctx.fillStyle = p.color;

        ctx.font = `${p.size}px monospace`;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";


        /*
           Brilho dos caracteres claros
        */

        if (p.brightness > 0.72) {

            ctx.shadowBlur = 5;
            ctx.shadowColor = p.color;

        } else {

            ctx.shadowBlur = 0;

        }


        ctx.fillText(
            p.character,
            p.x,
            p.y
        );

    }


    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;


    animationFrame = requestAnimationFrame(
        animateParticles
    );

}


/* =========================================
   FUNDO DE PARTÍCULAS
========================================= */

let backgroundParticles = [];


function resizeBackground() {

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    backgroundCanvas.width =
        window.innerWidth * dpr;

    backgroundCanvas.height =
        window.innerHeight * dpr;

    backgroundCanvas.style.width =
        window.innerWidth + "px";

    backgroundCanvas.style.height =
        window.innerHeight + "px";


    bgCtx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );


    backgroundParticles = [];


    for (let i = 0; i < 65; i++) {

        backgroundParticles.push({

            x: Math.random() * window.innerWidth,

            y: Math.random() * window.innerHeight,

            size: Math.random() * 1.8,

            speed: 0.15 + Math.random() * 0.4,

            alpha: 0.1 + Math.random() * 0.4

        });

    }

}


function animateBackground() {

    bgCtx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );


    for (const p of backgroundParticles) {

        p.y -= p.speed;


        if (p.y < -5) {

            p.y = window.innerHeight + 5;

            p.x = Math.random() * window.innerWidth;

        }


        bgCtx.beginPath();

        bgCtx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );


        bgCtx.fillStyle =
            `rgba(255,190,220,${p.alpha})`;

        bgCtx.fill();

    }


    backgroundFrame = requestAnimationFrame(
        animateBackground
    );

}


/* =========================================
   RECOMEÇAR
========================================= */

function restart() {

    cancelAnimationFrame(animationFrame);

    revealed = false;


    finalMessage.classList.remove("visible");

    againButton.classList.remove("visible");

    portraitSection.classList.remove("visible");


    setTimeout(function () {

        portraitSection.style.visibility = "hidden";

        intro.style.display = "flex";

        intro.style.opacity = "1";

        intro.style.transform = "translateY(0)";


        setTimeout(function () {

            portraitSection.style.visibility = "";

            preparePortrait();

        }, 50);

    }, 1000);

}


/* =========================================
   EVENTOS
========================================= */

revealButton.addEventListener(
    "click",
    revealPortrait
);

againButton.addEventListener(
    "click",
    restart
);

window.addEventListener(
    "resize",
    resizeCanvas
);


/* =========================================
   INICIAR SITE
========================================= */

resizeBackground();

animateBackground();

resizeCanvas();
