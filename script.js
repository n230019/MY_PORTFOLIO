"use strict";

// GET CANVAS AND CONTEXT

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

// CANVAS SETTINGS

let width = 0;
let height = 0;
let particles = [];

const MAX_PARTICLES = 100;
const CONNECTION_DISTANCE = 115;
const POINTER_RADIUS = 120;

// POINTER SETTINGS

const pointer = {
    x: -1000,
    y: -1000,
    active: false
};

// RIPPLE SETTINGS

let ripples = [];

// RANDOM NUMBER FUNCTION

function random(min, max) {
    return Math.random() * (max - min) + min;
}

// CREATE PARTICLES

function createParticles() {

    particles = [];

    const count = Math.min(
        MAX_PARTICLES,
        Math.max(35, Math.floor(width * height / 11000))
    );

    for (let i = 0; i < count; i++) {

        particles.push({
            x: random(0, width),
            y: random(0, height),
            vx: random(-0.4, 0.4),
            vy: random(-0.4, 0.4),
            radius: random(1.2, 2.3)
        });

    }
}

// RESIZE CANVAS

function resizeCanvas() {

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
}

// MOVE POINTER

function movePointer(x, y) {

    pointer.x = x;
    pointer.y = y;
    pointer.active = true;

}

// MOUSE AND TOUCH MOVEMENT

window.addEventListener("pointermove", function (event) {

    movePointer(event.clientX, event.clientY);

});

// CLICK AND TOUCH EFFECT

/*window.addEventListener("pointerdown", function (event) {

    movePointer(event.clientX, event.clientY);

    ripples.push({
        x: event.clientX,
        y: event.clientY,
        radius: 5,
        alpha: 1
    });

    // Prevent too many simultaneous ripples
    if (ripples.length > 10) {
        ripples.shift();
    }

});
*/
// DIFFERENT COLOUR ON EVERY TOUCH OR CLICK

window.addEventListener("pointerdown", function (event) {

    movePointer(event.clientX, event.clientY);

    const randomHue = Math.floor(Math.random() * 360);

    ripples.push({
        x: event.clientX,
        y: event.clientY,
        radius: 10,
        alpha: 0.9,
        hue: randomHue
    });

    

});
// STOP POINTER INTERACTION

window.addEventListener("pointerup", function () {
    pointer.active = false;
});

window.addEventListener("pointercancel", function () {
    pointer.active = false;
});

window.addEventListener("pointerleave", function () {
    pointer.active = false;
});

// UPDATE PARTICLES

function updateParticles() {

    particles.forEach(function (particle) {

        particle.x += particle.vx;
        particle.y += particle.vy;

        // KEEP PARTICLES INSIDE SCREEN

        if (particle.x < 0) {
            particle.x = width;
        }

        if (particle.x > width) {
            particle.x = 0;
        }

        if (particle.y < 0) {
            particle.y = height;
        }

        if (particle.y > height) {
            particle.y = 0;
        }

        // INTERACTION WITH MOUSE OR FINGER

        if (pointer.active) {

            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;

            const distance = Math.hypot(dx, dy);

            if (
                distance < POINTER_RADIUS &&
                distance > 0.1
            ) {

                const force =
                    (POINTER_RADIUS - distance) / POINTER_RADIUS;

                particle.x += (dx / distance) * force * 3;
                particle.y += (dy / distance) * force * 3;

            }

        }

    });

}

// DRAW PARTICLES

function drawParticles() {

    particles.forEach(function (particle) {

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#a78bfa";
        ctx.fill();

    });

}

// CONNECT PARTICLES

function connectParticles() {

    for (let i = 0; i < particles.length; i++) {

        for (let j = i + 1; j < particles.length; j++) {

            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;

            const distance = Math.hypot(dx, dy);

            if (distance < CONNECTION_DISTANCE) {

                const opacity =
                    1 - distance / CONNECTION_DISTANCE;

                ctx.beginPath();

                ctx.moveTo(
                    particles[i].x,
                    particles[i].y
                );

                ctx.lineTo(
                    particles[j].x,
                    particles[j].y
                );

                ctx.strokeStyle =
                    rgba(150, 120, 255);

                ctx.lineWidth = 0.8;

                ctx.stroke();

            }

        }

    }

}

// DRAW TOUCH RIPPLE

/*function drawRipples() {

    ripples.forEach(function (ripple) {

        ctx.beginPath();

        ctx.arc(
            ripple.x,
            ripple.y,
            ripple.radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            rgba(180, 130, 255);

        ctx.lineWidth = 2;

        ctx.stroke();

        ripple.radius += 3;
        ripple.alpha -= 0.025;

    });

    // REMOVE COMPLETED RIPPLES

    ripples = ripples.filter(function (ripple) {
        return ripple.alpha > 0;
    });

}*/
function drawRipples() {

    ripples.forEach(function (ripple) {

        const gradient = ctx.createRadialGradient(
            ripple.x,
            ripple.y,
            0,
            ripple.x,
            ripple.y,
            ripple.radius
        );

        gradient.addColorStop(
            0,
            "hsla(" + ripple.hue + ", 100%, 65%, " +
            (ripple.alpha * 0.28) + ")"
        );

        gradient.addColorStop(
            0.5,
            "hsla(" + ripple.hue + ", 100%, 60%, " +
            (ripple.alpha * 0.12) + ")"
        );

        gradient.addColorStop(
            1,
            "hsla(" + ripple.hue + ", 100%, 60%, 0)"
        );

        ctx.beginPath();

        ctx.arc(
            ripple.x,
            ripple.y,
            ripple.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = gradient;
        ctx.fill();

        // Outer glowing ring
        ctx.beginPath();

        ctx.arc(
            ripple.x,
            ripple.y,
            ripple.radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            "hsla(" + ripple.hue + ", 100%, 70%, " +
            ripple.alpha + ")";

        ctx.lineWidth = 2;
        ctx.stroke();

        ripple.radius += 7;
        ripple.alpha -= 0.012;

    });

    ripples = ripples.filter(function (ripple) {
        return ripple.alpha > 0;
    });

}

// MAIN ANIMATION

function animate() {

    ctx.clearRect(0, 0, width, height);

    updateParticles();

    connectParticles();

    drawParticles();

    drawRipples();

    requestAnimationFrame(animate);

}

// INITIALIZE WEBSITE

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

animate();