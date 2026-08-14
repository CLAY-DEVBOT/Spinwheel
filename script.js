/* =========================================
   PURPLE LUCKY WHEEL
   13 MEMBERS • EQUAL CHANCE • 15 MINUTES
========================================= */


/* =========================================
   MEMBER LIST
========================================= */

const MEMBERS = [
    "Member 01",
    "Member 02",
    "Member 03",
    "Member 04",
    "Member 05",
    "Member 06",
    "Member 07",
    "Member 08",
    "Member 09",
    "Member 10",
    "Member 11",
    "Member 12",
    "Member 13"
];


/* =========================================
   SETTINGS
========================================= */

const TOTAL_TIME = 15; // 15 menit
const MEMBER_COUNT = MEMBERS.length;

const CHANCE = 100 / MEMBER_COUNT;


/* =========================================
   ELEMENT
========================================= */

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");

const timerElement = document.getElementById("timer");
const statusElement = document.getElementById("status");

const startButton = document.getElementById("startBtn");
const resetButton = document.getElementById("resetBtn");

const memberList = document.getElementById("memberList");
const memberCount = document.getElementById("memberCount");

const winnerOverlay =
    document.getElementById("winnerOverlay");

const winnerName =
    document.getElementById("winnerName");

const closeWinner =
    document.getElementById("closeWinner");


/* =========================================
   WHEEL VARIABLES
========================================= */

const TAU = Math.PI * 2;

const slice =
    TAU / MEMBER_COUNT;

let rotation = 0;

let animationFrame = null;

let timerInterval = null;

let running = false;

let endTime = 0;


/* =========================================
   WHEEL COLORS
========================================= */

const COLORS = [
    "#4c1d95",
    "#581c87",
    "#6b21a8",
    "#7e22ce",
    "#86198f",
    "#9333ea",
    "#a21caf",
    "#7c3aed",
    "#6d28d9",
    "#5b21b6",
    "#701a75",
    "#9d174d",
    "#4a044e"
];


/* =========================================
   MEMBER LIST
========================================= */

function renderMembers() {

    memberList.innerHTML = "";

    MEMBERS.forEach((member) => {

        const div =
            document.createElement("div");

        div.className = "member";

        div.textContent = member;

        memberList.appendChild(div);

    });

    memberCount.textContent =
        `${MEMBERS.length}/${MEMBERS.length}`;
}


/* =========================================
   DRAW WHEEL
========================================= */

function drawWheel() {

    const size = 700;

    const center = size / 2;

    const radius = size / 2 - 8;


    ctx.clearRect(
        0,
        0,
        size,
        size
    );


    /*
       Outer glow
    */

    ctx.beginPath();

    ctx.arc(
        center,
        center,
        radius,
        0,
        TAU
    );

    ctx.shadowBlur = 25;

    ctx.shadowColor = "#a855f7";

    ctx.fillStyle = "#140821";

    ctx.fill();

    ctx.shadowBlur = 0;


    /*
       Draw each member
    */

    MEMBERS.forEach(
        (member, index) => {

            const startAngle =
                rotation +
                index * slice -
                Math.PI / 2;

            const endAngle =
                startAngle +
                slice;


            /*
               Slice
            */

            ctx.beginPath();

            ctx.moveTo(
                center,
                center
            );

            ctx.arc(
                center,
                center,
                radius,
                startAngle,
                endAngle
            );

            ctx.closePath();


            ctx.fillStyle =
                COLORS[index % COLORS.length];

            ctx.fill();


            /*
               Border
            */

            ctx.strokeStyle =
                "rgba(255,255,255,0.7)";

            ctx.lineWidth = 3;

            ctx.stroke();


            /*
               Text
            */

            ctx.save();


            ctx.translate(
                center,
                center
            );


            ctx.rotate(
                startAngle +
                slice / 2
            );


            ctx.textAlign = "right";

            ctx.textBaseline = "middle";

            ctx.font =
                "700 19px Rajdhani";


            ctx.fillStyle =
                "#ffffff";


            ctx.shadowBlur = 6;

            ctx.shadowColor =
                "rgba(0,0,0,0.8)";


            let text = member;


            /*
               Potong nama kalau
               terlalu panjang
            */

            if (text.length > 14) {

                text =
                    text.substring(
                        0,
                        13
                    ) + "…";

            }


            ctx.fillText(
                text,
                radius - 25,
                0
            );


            ctx.restore();

        }
    );


    /*
       Inner ring
    */

    ctx.beginPath();

    ctx.arc(
        center,
        center,
        radius - 6,
        0,
        TAU
    );

    ctx.strokeStyle =
        "rgba(255,255,255,0.2)";

    ctx.lineWidth = 7;

    ctx.stroke();

}


/* =========================================
   TIMER
========================================= */

function updateTimer(seconds) {

    const minutes =
        Math.floor(seconds / 60);

    const secs =
        seconds % 60;


    timerElement.textContent =
        `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

}


/* =========================================
   RANDOM WINNER
========================================= */

/*
    Menggunakan Web Crypto API.

    Setiap member mempunyai kesempatan
    yang sama: 1 / 13 = 7.69%
*/

function getRandomWinner() {

    const randomArray =
        new Uint32Array(1);


    crypto.getRandomValues(
        randomArray
    );


    const randomNumber =
        randomArray[0] /
        4294967296;


    const index =
        Math.floor(
            randomNumber *
            MEMBERS.length
        );


    return index;

}


/* =========================================
   START WHEEL ANIMATION
========================================= */

function spinWheel() {

    if (!running) {
        return;
    }


    /*
       Kecepatan wheel
    */

    rotation += 0.08;


    drawWheel();


    animationFrame =
        requestAnimationFrame(
            spinWheel
        );

}


/* =========================================
   START GACHA
========================================= */

function startGacha() {

    if (running) {
        return;
    }


    running = true;


    /*
       Set waktu akhir
    */

    endTime =
        Date.now() +
        TOTAL_TIME * 1000;


    /*
       UI
    */

    startButton.disabled = true;

    startButton.textContent =
        "GACHA RUNNING...";


    statusElement.textContent =
        "13 MEMBERS • GOOD LUCK!";


    /*
       Start wheel
    */

    spinWheel();


    /*
       Start timer
    */

    timerInterval =
        setInterval(() => {

            const remaining =
                Math.max(
                    0,
                    Math.ceil(
                        (endTime - Date.now()) /
                        1000
                    )
                );


            updateTimer(
                remaining
            );


            /*
               Waktu habis
            */

            if (remaining <= 0) {

                clearInterval(
                    timerInterval
                );


                finishGacha();

            }

        }, 250);

}


/* =========================================
   FINISH GACHA
========================================= */

function finishGacha() {

    running = false;


    cancelAnimationFrame(
        animationFrame
    );


    /*
       Pilih pemenang
    */

    const winnerIndex =
        getRandomWinner();


    const winner =
        MEMBERS[winnerIndex];


    /*
       Hitung posisi wheel
       supaya berhenti di pemenang
    */

    const currentRotation =
        ((rotation % TAU) + TAU) % TAU;


    /*
       Posisi tengah slice
    */

    const targetAngle =
        -(
            winnerIndex * slice +
            slice / 2
        );


    let difference =
        targetAngle -
        currentRotation;


    /*
       Pastikan bergerak ke depan
    */

    while (difference < 0) {

        difference += TAU;

    }


    /*
       Tambahkan beberapa
       putaran dramatis
    */

    const finalRotation =
        rotation +
        difference +
        TAU * 7;


    const startRotation =
        rotation;


    const duration =
        6000;


    const startTime =
        performance.now();


    /*
       Smooth easing
    */

    function easeOut(t) {

        return 1 -
            Math.pow(
                1 - t,
                3
            );

    }


    function animateStop(currentTime) {

        const elapsed =
            currentTime -
            startTime;


        const progress =
            Math.min(
                elapsed / duration,
                1
            );


        const eased =
            easeOut(progress);


        rotation =
            startRotation +
            (
                finalRotation -
                startRotation
            ) * eased;


        drawWheel();


        if (progress < 1) {

            requestAnimationFrame(
                animateStop
            );

        } else {

            rotation =
                finalRotation;


            drawWheel();


            /*
               Gacha selesai
            */

            statusElement.textContent =
                "GACHA COMPLETE";


            startButton.disabled =
                false;


            startButton.textContent =
                "START AGAIN";


            /*
               Tampilkan winner
            */

            setTimeout(() => {

                showWinner(
                    winner
                );

            }, 500);

        }

    }


    requestAnimationFrame(
        animateStop
    );

}


/* =========================================
   WINNER POPUP
========================================= */

function showWinner(name) {

    winnerName.textContent =
        name;


    winnerOverlay.classList.add(
        "show"
    );

}


/* =========================================
   CLOSE WINNER
========================================= */

closeWinner.addEventListener(
    "click",
    () => {

        winnerOverlay.classList.remove(
            "show"
        );

    }
);


/* =========================================
   RESET
========================================= */

function resetGacha() {

    running = false;


    cancelAnimationFrame(
        animationFrame
    );


    clearInterval(
        timerInterval
    );


    rotation = 0;


    updateTimer(
        TOTAL_TIME
    );


    statusElement.textContent =
        "READY TO START";


    startButton.disabled =
        false;


    startButton.textContent =
        "START GACHA";


    winnerOverlay.classList.remove(
        "show"
    );


    drawWheel();

}


/* =========================================
   BUTTON EVENTS
========================================= */

startButton.addEventListener(
    "click",
    startGacha
);


resetButton.addEventListener(
    "click",
    resetGacha
);


/* =========================================
   INITIALIZE
========================================= */

renderMembers();

updateTimer(
    TOTAL_TIME
);

drawWheel();