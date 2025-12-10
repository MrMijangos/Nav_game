/* Solución sin sprites
const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

// --- 1. CONFIGURACIÓN DE IMÁGENES ---

// AQUÍ PONES TUS ARCHIVOS:
const rutasDeTusImagenes = [
    './assets/spaceship/1.png', // Frame 1
    './assets/spaceship/2.png', // Frame 2
    './assets/spaceship/3.png', // Frame 3
    './assets/spaceship/4.png', // Frame 4
    './assets/spaceship/5.png', // Frame 5
    './assets/spaceship/6.png', // Frame 6
    './assets/spaceship/7.png', // Frame 7
    './assets/spaceship/8.png', // Frame 8
];

const imagenesCargadas = []; // Aquí se guardarán los objetos imagen reales
let conteoCargas = 0;        // Para saber cuándo están listas

// Función para precargar todas las imágenes antes de jugar
function cargarRecursos() {
    rutasDeTusImagenes.forEach((ruta, index) => {
        const img = new Image();
        img.src = ruta;
        
        // Cuando una carga, sumamos al contador
        img.onload = () => {
            conteoCargas++;
            console.log(`Cargada imagen ${index + 1} de ${rutasDeTusImagenes.length}`);
            
            // Si ya cargaron TODAS (las 8), arrancamos el juego
            if (conteoCargas === rutasDeTusImagenes.length) {
                // Ordenamos el array para asegurar que el 1 es el 1 y el 2 es el 2
                // (A veces cargan en desorden por internet)
                loop(); 
            }
        };
        
        imagenesCargadas.push(img);
    });
}

// --- 2. OBJETOS ---

const Jugador = {
    x: canvas.width / 2 - 32,
    y: canvas.height - 100,
    ancho: 64,  // Tamaño visual en pantalla
    alto: 64,
    
    // ANIMACIÓN
    sprites: imagenesCargadas, // Referencia a nuestro array de fotos
    frameActual: 0,
    totalFrames: 8,            // Tienes 8 imágenes
    timerAnimacion: 0,
    velocidadAnimacion: 5      // Velocidad (menor = más rápido)
}

let bala = null;

function crearBala(x, y){
    return { color: "#ffff00", x: x, y: y, ancho: 5, alto: 15, active: true }
}

// --- 3. CONTROLES (Igual que antes) ---
const teclas = { Arriba: false, Abajo: false, Izquierda: false, Derecha: false }
let spaceKeyPressed = false;

window.addEventListener('keydown', (e) => { if(e.code === "Space") { e.preventDefault(); shoot(); } else moveOrStop(e.key, true) });
window.addEventListener('keyup', (e) => { if(e.code === "Space") spaceKeyPressed = false; else moveOrStop(e.key, false) });

function moveOrStop(key, move){
    switch(key) {
        case 'ArrowUp': case 'w': case 'W': teclas.Arriba = move; break;
        case 'ArrowDown': case 's': case 'S': teclas.Abajo = move; break;
        case 'ArrowLeft': case 'a': case 'A': teclas.Izquierda = move; break;
        case 'ArrowRight': case 'd': case 'D': teclas.Derecha = move; break;
    }
}

function shoot() {
    if(!spaceKeyPressed){
        // Ajustamos x + 32 (mitad de 64)
        bala = crearBala(Jugador.x + 32 - 2.5, Jugador.y);
        spaceKeyPressed = true;
    }
}

// --- 4. LÓGICA ---

function actualizar() {
    // Movimiento Jugador
    if(teclas.Arriba && Jugador.y > 0) Jugador.y -= 5
    if(teclas.Abajo && Jugador.y < (canvas.height - Jugador.alto)) Jugador.y += 5
    if(teclas.Izquierda && Jugador.x > 0) Jugador.x -=5
    if(teclas.Derecha && Jugador.x < canvas.width - Jugador.ancho) Jugador.x +=5
    
    // Movimiento Bala
    if(bala !== null && bala.active){
        bala.y -= 10;
        if (bala.y + bala.alto < 0) { bala.active = false; bala = null; }
    }

    // --- LÓGICA DE ANIMACIÓN ---
    Jugador.timerAnimacion++;
    if (Jugador.timerAnimacion > Jugador.velocidadAnimacion) {
        Jugador.frameActual++;
        
        // Si llegamos al final del array (8), volvemos a la imagen 0
        if (Jugador.frameActual >= Jugador.totalFrames) {
            Jugador.frameActual = 0;
        }
        Jugador.timerAnimacion = 0;
    }
}

function dibujar(){
    ctx.clearRect(0,0, canvas.width, canvas.height);
    
    // --- DIBUJAR SPRITE ACTUAL ---
    // 1. Seleccionamos la foto correspondiente al frame actual
    let imagenParaDibujar = Jugador.sprites[Jugador.frameActual];

    // 2. Usamos el drawImage simple (Imagen, X, Y, Ancho, Alto)
    // OJO: Asegúrate de que la imagen haya cargado antes de dibujarla (el onload lo garantiza)
    if (imagenParaDibujar) {
            ctx.drawImage(
            imagenParaDibujar, 
            Jugador.x, 
            Jugador.y, 
            Jugador.ancho, 
            Jugador.alto
        );
    }
    
    // Dibujar Bala
    if (bala !== null && bala.active) {
        ctx.fillStyle = bala.color;
        ctx.fillRect(bala.x, bala.y, bala.ancho, bala.alto);
    }
}

function loop(){
    actualizar();
    dibujar();
    requestAnimationFrame(loop)
}

// --- INICIO ---
// En lugar de llamar a loop(), llamamos al cargador
cargarRecursos();*/

/* Solución con sprites */

const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

// --- 1. CARGA DEL SPRITE SHEET ---
const imagenSprite = new Image();
const imgPowerUp = new Image();
imgPowerUp.src = './assets/space-ship/power-up.webp';

let aviso = {
    texto: "",
    timer: 0
}
let modoEscopeta = false;
let vidas = 3;
let juegoTerminado = false;
let puntaje = 0;
let powerUp = {
    x: 0,
    y: 0,
    ancho: 30,
    alto: 30,
    active: false,
    sprite: imgPowerUp
};

const imgEnemigo = new Image();
imgEnemigo.src = './assets/space-ship/enemy.webp';

let enemigos = [];

let jefe = null;
let esperandoJefe = false;

const imgJefe = new Image();
imgJefe.src = './assets/space-ship/jefe.webp';

// ¡IMPORTANTE! REEMPLAZA ESTO CON LA RUTA DE TU IMAGEN
imagenSprite.src = './assets/space-ship/space-ship_spritesheet.webp';


const Jugador = {
    x: canvas.width / 2 - 40, // Centrado aproximado
    y: canvas.height - 100,
    ancho: 80,  // Tamaño FINAL en el juego (puedes hacerlo más grande o chico)
    alto: 80,

    sprite: imagenSprite,
    totalFrames: 1,
    frameActual: 0,

    anchoOriginalFrame: 0,
    altoOriginalFrame: 0,

    timerAnimacion: 0,
    velocidadAnimacion: 4
}

let balas = [];

function crearBala(x, y, velX = 0) {
    return { color: "#911212ff", x: x, y: y, ancho: 6, alto: 18, active: true, velX: velX }
}

// --- CONTROLES ---
const teclas = { Arriba: false, Abajo: false, Izquierda: false, Derecha: false }
let spaceKeyPressed = false;
window.addEventListener('keydown', (e) => { if (e.code === "Space") { e.preventDefault(); shoot(); } else moveOrStop(e.key, true) });
window.addEventListener('keyup', (e) => { if (e.code === "Space") spaceKeyPressed = false; else moveOrStop(e.key, false) });
function moveOrStop(key, move) { switch (key) { case 'ArrowUp': case 'w': case 'W': teclas.Arriba = move; break; case 'ArrowDown': case 's': case 'S': teclas.Abajo = move; break; case 'ArrowLeft': case 'a': case 'A': teclas.Izquierda = move; break; case 'ArrowRight': case 'd': case 'D': teclas.Derecha = move; break; } }

function shoot() {
    if (!spaceKeyPressed) {
        let centroNave = Jugador.x + (Jugador.ancho / 2 - 3);

        if (modoEscopeta) {
            balas.push(crearBala(centroNave, Jugador.y, -2));
            balas.push(crearBala(centroNave, Jugador.y, 0));
            balas.push(crearBala(centroNave, Jugador.y, 2));

        } else {
            balas.push(crearBala(centroNave, Jugador.y, 0));
        }
        spaceKeyPressed = true;
    }
}

function actualizar() {
    // 1. SI EL JUEGO TERMINÓ, DETENER TODO AL INICIO
    if (juegoTerminado) return;

    // Movimiento Jugador
    if (teclas.Arriba && Jugador.y > 0) Jugador.y -= 3
    if (teclas.Abajo && Jugador.y < (canvas.height - Jugador.alto)) Jugador.y += 3
    if (teclas.Izquierda && Jugador.x > 0) Jugador.x -= 3
    if (teclas.Derecha && Jugador.x < canvas.width - Jugador.ancho) Jugador.x += 3

    // Movimiento Balas
    balas.forEach((b, index) => {
        if (b.active) {
            b.y -= 10;
            b.x += b.velX;
            if (b.y + b.alto < 0) {
                b.active = false;
                balas.splice(index, 1);
            }
        }
    });

    // Lógica PowerUp
    if (powerUp.active) {
        if (Jugador.x < powerUp.x + powerUp.ancho &&
            Jugador.x + Jugador.ancho > powerUp.x &&
            Jugador.y < powerUp.y + powerUp.alto &&
            Jugador.y + Jugador.alto > powerUp.y) {

            if (timerDesaparicion) clearTimeout(timerDesaparicion);
            activarEscopeta();
            powerUp.active = false;
        }
    }

    // Lógica Enemigos Normales
    enemigos.forEach((enemigo) => {
        if (enemigo.active) {
            enemigo.y += enemigo.velocidad;

            let margen = 10;

            if (Jugador.x + margen < enemigo.x + enemigo.ancho - margen &&
                Jugador.x + Jugador.ancho - margen > enemigo.x + margen &&
                Jugador.y + margen < enemigo.y + enemigo.alto - margen &&
                Jugador.y + Jugador.alto - margen > enemigo.y + margen) {

                enemigo.active = false;
                vidas--;
                console.log("¡Colisión! Vidas: " + vidas);
                if (vidas <= 0) juegoTerminado = true;
            }

            if (enemigo.y > canvas.height) {
                enemigo.active = false;
            }

            // Colisión con balas
            balas.forEach((bala) => {
                if (bala.active && enemigo.active) {
                    if (bala.x < enemigo.x + enemigo.ancho &&
                        bala.x + bala.ancho > enemigo.x &&
                        bala.y < enemigo.y + enemigo.alto &&
                        bala.y + bala.alto > enemigo.y) {

                        bala.active = false;
                        enemigo.active = false;

                        puntaje += 1;
                        console.log("Enemigo eliminado");
                    }
                }
            });
        }
    });

    // Lógica Shooters
    enemigosShooters.forEach(shooter => {
        if (shooter.active) {
            if (shooter.y < shooter.yDestino) {
                shooter.y += shooter.velocidad;
            } else {
                shooter.timerDisparo--;
                if (shooter.timerDisparo <= 0) {
                    balasEnemigas.push(crearBalaEnemiga(shooter.x + shooter.ancho / 2, shooter.y + shooter.alto));
                    shooter.timerDisparo = 300;
                }
            }

            // Choque Jugador vs Shooter (Cuerpo a cuerpo)
            if (Jugador.x < shooter.x + shooter.ancho &&
                Jugador.x + Jugador.ancho > shooter.x &&
                Jugador.y < shooter.y + shooter.alto &&
                Jugador.y + Jugador.alto > shooter.y) {

                shooter.active = false;
                vidas--;
                if (vidas <= 0) juegoTerminado = true;
            }

            // Choque Balas vs Shooter
            balas.forEach(bala => {
                if (bala.active && shooter.active) {
                    if (bala.x < shooter.x + shooter.ancho &&
                        bala.x + bala.ancho > shooter.x &&
                        bala.y < shooter.y + shooter.alto &&
                        bala.y + bala.alto > shooter.y) {

                        bala.active = false;
                        shooter.active = false;
                        puntaje += 3;
                        console.log("¡Shooter destruido!");
                    }
                }
            });
        }
    });

    if (puntaje >= 10 && jefe === null && !esperandoJefe) {
        esperandoJefe = true;
        mostrarAviso("¡ALERTA! ¡JEFE APROXIMÁNDOSE!");
        enemigos = [];
        enemigosShooters = [];
    }

    if (esperandoJefe && aviso.timer <= 0 && jefe === null) {
        jefe = crearJefe();
        esperandoJefe = false;
    }

    if (jefe !== null && jefe.active) {

        if (jefe.cayendo) {
            jefe.y += 5;

            if (jefe.y > canvas.height) {
                jefe.y = -100;
                jefe.cayendo = false;
                jefe.timerCaida = 1000;
            }
        } else {
            if (jefe.y < 50) jefe.y += 1;

            jefe.x += jefe.velocidad * jefe.dirX;
            if (jefe.x + jefe.ancho > canvas.width || jefe.x < 0) {
                jefe.dirX *= -1;
            }

            jefe.timerCaida--;
            if (jefe.timerCaida < 60) {
                jefe.x += Math.random() * 20 - 10;
            }
            if (jefe.timerCaida <= 0) {
                jefe.cayendo = true;
            }

            jefe.timerDisparo++;
            if (jefe.timerDisparo > 250) {
                let centro = jefe.x + jefe.ancho / 2;
                let abajo = jefe.y + jefe.alto;

                // Balas más delgadas y largas (ancho 10, alto 40)
                balasEnemigas.push(crearBalaEnemiga(centro, abajo, -2, 10, 40));
                balasEnemigas.push(crearBalaEnemiga(centro, abajo, 0, 10, 40));
                balasEnemigas.push(crearBalaEnemiga(centro, abajo, 2, 10, 40));

                jefe.timerDisparo = 0;
            }
        }

        balas.forEach(bala => {
            if (bala.active && jefe && jefe.active) {
                if (bala.x < jefe.x + jefe.ancho &&
                    bala.x + bala.ancho > jefe.x &&
                    bala.y < jefe.y + jefe.alto &&
                    bala.y + bala.alto > jefe.y) {

                    bala.active = false;
                    jefe.hp--;
                    console.log("Jefe HP: " + jefe.hp);

                    if (jefe.hp < 0) {
                        jefe.active = false;
                        vidas += 2;
                        jefe = null;
                        puntaje = 0;
                        mostrarAviso("¡JEFE DERROTADO!");
                    }
                }
            }
        });

        if (jefe && Jugador.x < jefe.x + jefe.ancho &&
            Jugador.x + Jugador.ancho > jefe.x &&
            Jugador.y < jefe.y + jefe.alto &&
            Jugador.y + Jugador.alto > jefe.y) {

            vidas--;
            if (vidas <= 0) juegoTerminado = true;
        }
    }
    // Lógica Balas Enemigas
    balasEnemigas.forEach(b => {
        if (b.active) {
            b.y += b.speed;
            if (b.velX) b.x += b.velX;

            if (b.y > canvas.height) b.active = false;

            // Si te pegan
            if (b.x < Jugador.x + Jugador.ancho &&
                b.x + b.ancho > Jugador.x &&
                b.y < Jugador.y + Jugador.alto &&
                b.y + b.alto > Jugador.y) {

                b.active = false;
                vidas--;
                if (vidas <= 0) juegoTerminado = true;
                console.log("¡TE DIERON!");
            }
        }
    });

    // Limpieza
    enemigosShooters = enemigosShooters.filter(e => e.active);
    balasEnemigas = balasEnemigas.filter(b => b.active);
    enemigos = enemigos.filter(e => e.active); // Agregué limpieza de enemigos normales también

    // Animación
    Jugador.frameActual = 0;

    if (aviso.timer > 0) aviso.timer--;
}
function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- DIBUJAR SPRITE RECORTADO ---

    // 1. Calculamos la coordenada X del recorte.
    let recorteX = Jugador.frameActual * Jugador.anchoOriginalFrame;
    let recorteY = 0; // Como es una tira horizontal, Y siempre es 0

    // 2. Dibujamos 
    if (Jugador.anchoOriginalFrame > 0) {
        // Sprite normal
        ctx.drawImage(
            Jugador.sprite,             // Imagen fuente
            recorteX, recorteY,         // Dónde empieza el recorte (X, Y)
            Jugador.anchoOriginalFrame, // Ancho del recorte
            Jugador.altoOriginalFrame,  // Alto del recorte
            Jugador.x, Jugador.y,       // Posición en Canvas
            Jugador.ancho, Jugador.alto // Tamaño en Canvas (lo escala al tamaño que definimos arriba)
        );
    } else {
        // Fallback si no hay imagen
        ctx.fillStyle = "red";
        ctx.fillRect(Jugador.x, Jugador.y, Jugador.ancho, Jugador.alto);
    }

    if (powerUp.active) {
        // Si la imagen cargó, la dibujamos
        if (powerUp.sprite.complete && powerUp.sprite.naturalWidth > 0) {
            ctx.drawImage(powerUp.sprite, powerUp.x, powerUp.y, powerUp.ancho, powerUp.alto);
        } else {
            // Si no (o si no existe el archivo), dibujamos un cuadro verde
            ctx.fillStyle = "green";
            ctx.fillRect(powerUp.x, powerUp.y, powerUp.ancho, powerUp.alto);
        }
    }

    // Bala
    balas.forEach(b => {
        if (b.active) {
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x, b.y, b.ancho, b.alto);
        }
    });

    enemigos.forEach(e => {
        if (e.active) {
            if (e.sprite.complete && e.sprite.naturalWidth > 0) {
                ctx.drawImage(e.sprite, e.x, e.y, e.ancho, e.alto);
            } else {
                ctx.fillStyle = "blue";
                ctx.fillRect(e.x, e.y, e.ancho, e.alto);
            }
        }
    });

    // Dibujar Shooters
    enemigosShooters.forEach(s => {
        if (s.active) {
            if (s.sprite.complete && s.sprite.naturalWidth > 0) {
                ctx.drawImage(s.sprite, s.x, s.y, s.ancho, s.alto);
            } else {
                ctx.fillStyle = "blue";
                ctx.fillRect(s.x, s.y, s.ancho, s.alto);
            }
        }
    });

    if (jefe !== null && jefe.active) {
        if (jefe.sprite.complete) {
            ctx.drawImage(jefe.sprite, jefe.x, jefe.y, jefe.ancho, jefe.alto);
        } else {
            ctx.fillStyle = "red";
            ctx.fillRect(jefe.x, jefe.y, jefe.ancho, jefe.alto);
        }

        ctx.fillStyle = "red";
        ctx.fillRect(jefe.x, jefe.y - 10, (jefe.hp / 25) * jefe.ancho, 5);
    }

    // Dibujar Balas Enemigas
    balasEnemigas.forEach(b => {
        if (b.active) {
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x, b.y, b.ancho, b.alto);
        }
    });


    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Vidas: " + vidas, 10, 30);

    ctx.fillText("Puntaje: " + puntaje, 10, 60);

    // --- PANTALLA GAME OVER ---
    if (juegoTerminado) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)"; // Fondo oscuro transparente
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "red";
        ctx.font = "50px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
        ctx.textAlign = "start"; // Importante: Resetear alineación
    }
    if (aviso.timer > 0) {
        ctx.fillStyle = "gold";
        ctx.font = "30px Arial";
        ctx.textAlign = "center";
        ctx.fillText(aviso.texto, canvas.width / 2, canvas.height / 2);
        ctx.textAlign = "start";
    }
}

function loop() {
    actualizar();
    dibujar();
    requestAnimationFrame(loop)
}

// --- INICIALIZACIÓN INTELIGENTE ---
console.log("Cargando Sprite Sheet...");

imagenSprite.onload = function () {
    console.log("¡Imagen cargada correctamente!");

    // AQUÍ ESTÁ EL TRUCO:
    // Calculamos cuánto mide UN solo cuadrito automáticamente
    // Divide el ancho total de la imagen por 8 frames
    Jugador.anchoOriginalFrame = this.width / Jugador.totalFrames;
    // La altura del cuadro es la altura total de la imagen
    Jugador.altoOriginalFrame = this.height;

    // Arrancamos el generador de powerups
    programarSiguientePowerUp();

    // Arrancamos el juego solo cuando tenemos estos datos


    programarEnemigos();
    programarShooters();

    loop();
};

// Si algo falla, que nos avise
imagenSprite.onerror = function () {
    console.error("Error al cargar la imagen. Usando modo sin sprites.");

    // Fallback: definimos dimensiones por defecto y arrancamos el loop
    Jugador.anchoOriginalFrame = 0; // Indicador de que no hay sprite
    Jugador.altoOriginalFrame = 0;

    programarSiguientePowerUp();
    loop();
};

let timerEscopeta = null;

function activarEscopeta() {
    modoEscopeta = true;
    console.log("Escopeta activada");

    if (timerEscopeta) clearTimeout(timerEscopeta);
    timerEscopeta = setTimeout(() => {
        modoEscopeta = false;
        console.log("Escopeta desactivada");
    }, 5000);
}

let timerDesaparicion = null;

function programarSiguientePowerUp() {
    // Calculamos tiempo aleatorio (entre 5 y 15 segundos)
    let tiempoRandom = Math.random() * (15000 - 5000) + 5000;

    setTimeout(() => {
        if (!powerUp.active) {
            powerUp.x = Math.random() * (canvas.width - powerUp.ancho);
            powerUp.y = Math.random() * (canvas.height / 2 + 50);
            powerUp.active = true;
            console.log("PowerUp apareció en: ", powerUp.x, powerUp.y);

            timerDesaparicion = setTimeout(() => {
                if (powerUp.active) {
                    powerUp.active = false;
                    console.log("PowerUp desapareció por tiempo");
                }
            }, 5000);
        }
        // Recursividad para que siga apareciendo
        programarSiguientePowerUp();
    }, tiempoRandom);
}

function crearEnemigo() {
    return {
        x: Math.random() * (canvas.width - 50),
        y: -50,
        ancho: 50,
        alto: 50,
        sprite: imgEnemigo,
        velocidad: 1,
        active: true
    };
}
function programarEnemigos() {
    // DIFICULTAD AUMENTADA: entre 300ms y 1000ms (0.3s a 1s)
    let timerRandom = Math.random() * (1000 - 300) + 300;

    setTimeout(() => {
        if (jefe === null && !esperandoJefe) {
            enemigos.push(crearEnemigo());
        }

        programarEnemigos();
    }, timerRandom);
}


let enemigosShooters = [];
let balasEnemigas = [];
// lo puse abajo para no perderme buscando
const imgShooter = new Image();
imgShooter.src = './assets/space-ship/enemy2.png';

function crearShooter() {
    return {
        x: Math.random() * (canvas.width - 50),
        y: -50,
        yDestino: Math.random() * 150 + 20,
        ancho: 50,
        alto: 50,
        sprite: imgShooter,
        velocidad: 2,
        active: true,
        timerDisparo: 250
    };
}

function programarShooters() {
    let tiempoRandom = Math.random() * (6000 - 3000) + 3000;

    setTimeout(() => {

        if (jefe === null && !esperandoJefe) {
            enemigosShooters.push(crearShooter());
        }
        programarShooters();
    }, tiempoRandom);
}

function crearBalaEnemiga(x, y, velX = 0, ancho = 8, alto = 8) {
    return {
        x: x,
        y: y,
        ancho: ancho,
        alto: alto,
        velX: velX,
        speed: 2,
        active: true,
        color: "purple"
    };
}

function crearJefe() {
    return {
        x: canvas.width / 2 - 50,
        y: -100,
        ancho: 100,
        alto: 100,
        hp: 25,
        sprite: imgJefe,
        active: true,

        dirX: 1,
        velocidad: 0.5,

        timerDisparo: 0,

        timerCaida: 600,
        cayendo: false
    };
}

function mostrarAviso(texto) {
    aviso.texto = texto;
    aviso.timer = 180;
}