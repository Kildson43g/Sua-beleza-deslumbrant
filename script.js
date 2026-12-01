/* =====================================
   ELEMENTOS
===================================== */

const intro = document.getElementById("intro");

const revealButton =
    document.getElementById("revealButton");

const portraitSection =
    document.getElementById("portraitSection");

const portraitCanvas =
    document.getElementById("portraitCanvas");

const ctx = portraitCanvas.getContext("2d");

const finalMessage =
    document.getElementById("finalMessage");

const againButton =
    document.getElementById("againButton");

const backgroundCanvas =
    document.getElementById("backgroundCanvas");

const bgCtx =
    backgroundCanvas.getContext("2d");


/* =====================================
   CONFIGURAÇÕES
===================================== */

const IMAGE_PATH = "pyetra.jpg";

const characters = [
    " ",
    ".",
    ":",
    "-",
    "=",
    "+",
    "*",
    "#",
    "%",
    "@",
    "♡",
    "♥",
    "P",
    "Y",
    "E",
    "T",
    "R",
    "A"
];

let particles = [];

let imageLoaded = false;
let revealed = false;

let animationFrame = null;
let backgroundFrame = null;

let image = new Image();


/* =====================================
   CARREGAR FOTO
===================================== */

image.onload = () => {

    imageLoaded = true;

    preparePortrait();

};

image.onerror = () => {

    console.error(
        "Não foi possível carregar pyetra.jpg. " +
        "Confira se a imagem está na raiz do repositório."
    );

};

image.src = IMAGE_PATH;


/* =====================================
   CANVAS RESPONSIVO
===================================== */

function resizeCanvas() {

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    const rect =
        portraitCanvas.getBoundingClientRect();

    portraitCanvas.width =
        rect.width * dpr;

    portraitCanvas.height =
        rect.height * dpr;

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

    resizeBackground();

    if (imageLoaded) {
        preparePortrait();
    }
}


/* =====================================
   PREPARAR IMAGEM
===================================== */

function preparePortrait() {

    if (!imageLoaded) return;

    const rect =
        portraitCanvas.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    if (width <= 0 || height <= 0) return;


    /* Canvas temporário */

    const tempCanvas =
        document.createElement("canvas");

    const tempCtx =
        tempCanvas.getContext("2d");

    tempCanvas.width = width;
    tempCanvas.height = height;


    /* Ajustar a foto sem deformar */

    const imageRatio =
        image.width / image.height;

    const canvasRatio =
        width / height;

    let drawWidth;
    let drawHeight;

    if (imageRatio > canvasRatio) {

        drawWidth = width * 0.94;
        drawHeight = drawWidth / imageRatio;

    } else {

        drawHeight = height * 0.95;
        drawWidth = drawHeight * imageRatio;

    }


    const drawX =
        (width - drawWidth) / 2;

    const drawY =
        (height - drawHeight) / 2;


    tempCtx.drawImage(
        image,
        drawX,
        drawY,
        drawWidth,
        drawHeight
    );


    const pixels =
        tempCtx.getImageData(
            0,
            0,
            width,
            height
        );


    /* Criar partículas */

    particles = [];

    /*
       Quanto menor o espaçamento,
       mais detalhada a imagem.

       Celular: 5 a 6 pixels
    */

    const step = 5.5;

    for (
        let y = 0;
        y < height;
        y += step
    ) {

        for (
            let x = 0;
            x < width;
            x += step
        ) {

            const pixelIndex =
                (Math.floor(y) * width +
                 Math.floor(x)) * 4;


            const r =
                pixels.data[pixelIndex];

            const g =
                pixels.data[pixelIndex + 1];

            const b =
                pixels.data[pixelIndex + 2];

            const alpha =
                pixels.data[pixelIndex + 3];


            if (alpha < 100) continue;


            /* Luminosidade */

            const brightness =
                (r * 0.299 +
                 g * 0.587 +
                 b * 0.114) / 255;


            /*
               Pixels escuros recebem
               caracteres mais densos.
            */

            const charIndex =
                Math.floor(
                    brightness *
                    (characters.length - 1)
                );

            const character =
                characters[charIndex];


            /* Cor estilizada */

            let color;

            if (brightness < 0.25) {

                color = "#4c1026";

            } else if (brightness < 0.45) {

                color = "#8f2449";

            } else if (brightness < 0.65) {

                color = "#d65c8b";

            } else if (brightness < 0.82) {

                color = "#f2b4d0";

            } else {

                color = "#fff0f7";

            }


            /*
               Coordenadas finais.

               São as posições que formarão
               a imagem.
            */

            const targetX =
                x - width / 2;

            const targetY =
                y - height / 2;


            /*
               Começam espalhadas.

               Depois se juntam.
            */

            const startX =
                (Math.random() - 0.5) *
                window.innerWidth * 1.8;

            const startY =
                (Math.random() - 0.5) *
                window.innerHeight * 1.8;


            particles.push({

                x: startX,
                y: startY,

                targetX,
                targetY,

                vx: 0,
                vy: 0,

                character,

                color,

                brightness,

                size:
                    step * (
                        0.75 +
                        Math.random() * 0.35
                    ),

                delay:
                    Math.random() * 1.5,

                settled: false

            });

        }

    }

}


/* =====================================
   REVELAÇÃO
===================================== */

function revealPortrait() {

    if (revealed) return;

    if (!imageLoaded) {

        revealButton.textContent =
            "Carregando...";

        return;

    }

    revealed = true;

    intro.style.opacity = "0";

    intro.style.transform =
        "translateY(-20px)";

    setTimeout(() => {

        intro.style.display = "none";

        portraitSection.classList.add("visible");

        preparePortrait();

        animateParticles();

        /*
           Depois que os caracteres
           terminarem de se organizar.
        */

        setTimeout(() => {

            finalMessage.classList.add("visible");

        }, 5000);


        setTimeout(() => {

            againButton.classList.add("visible");

        }, 7500);

    }, 1000);

}


/* =====================================
   ANIMAR PARTÍCULAS
===================================== */

function animateParticles() {

    cancelAnimationFrame(animationFrame);

    const rect =
        portraitCanvas.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    /*
       Centralizar a imagem.

       As partículas são calculadas
       relativas ao centro do canvas.
    */

    ctx.save();

    ctx.translate(
        width / 2,
        height / 2
    );


    const elapsed =
        performance.now() / 1000;


    for (const p of particles) {


        /* Atraso individual */

        if (elapsed < p.delay) {

            continue;

        }


        /* Movimento de aproximação */

        const dx =
            p.targetX - p.x;

        const dy =
            p.targetY - p.y;


        p.vx += dx * 0.025;
        p.vy += dy * 0.025;

        p.vx *= 0.82;
        p.vy *= 0.82;

        p.x += p.vx;
        p.y += p.vy;


        /*
           Quando já estão no lugar,
           movimento quase imperceptível.
        */

        if (
            Math.abs(dx) < 0.5 &&
            Math.abs(dy) < 0.5
        ) {

            p.settled = true;

        }


        /* Brilho */

        const pulse =
            0.7 +
            Math.sin(
                performance.now() / 800 +
                p.targetX
            ) * 0.15;


        ctx.globalAlpha =
            p.brightness < 0.15
                ? 0.45
                : pulse;


        ctx.fillStyle = p.color;

        ctx.font =
            `${p.size}px monospace`;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";


        /*
           Pequeno brilho nos
           caracteres mais claros.
        */

        if (p.brightness > 0.7) {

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


    animationFrame =
        requestAnimationFrame(
            animateParticles
        );

}


/* =====================================
   FUNDO ANIMADO
===================================== */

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

    for (let i = 0; i < 60; i++) {

        backgroundParticles.push({

            x: Math.random() *
                window.innerWidth,

            y: Math.random() *
                window.innerHeight,

            size: Math.random() * 2,

            speed:
                0.15 +
                Math.random() * 0.35,

            alpha:
                0.1 +
                Math.random() * 0.4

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

            p.y =
                window.innerHeight + 5;

            p.x =
                Math.random() *
                window.innerWidth;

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


    backgroundFrame =
        requestAnimationFrame(
            animateBackground
        );

}


/* =====================================
   RECOMEÇAR
===================================== */

function restart() {

    cancelAnimationFrame(animationFrame);

    revealed = false;

    finalMessage.classList.remove("visible");

    againButton.classList.remove("visible");

    portraitSection.classList.remove("visible");


    setTimeout(() => {

        portraitSection.style.visibility =
            "hidden";

        intro.style.display = "flex";

        intro.style.opacity = "1";

        intro.style.transform =
            "translateY(0)";

        portraitSection.style.visibility =
            "";

        preparePortrait();

    }, 1000);

}


/* =====================================
   EVENTOS
===================================== */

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


/* =====================================
   INICIAR
===================================== */

resizeBackground();

animateBackground();
