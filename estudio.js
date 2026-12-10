//funcionamiento

//configuraciones

const AudioContextClass = window.AudioContext || window.webkitAudioContext;

const audioCtx = new AudioContextClass();

//salida de audio principal

const masterGain = audioCtx.createGain();

masterGain.gain.value = 0.85;

const recordingDestination = audioCtx.createMediaStreamDestination();

masterGain.connect(audioCtx.destination);

masterGain.connect(recordingDestination);

//delay

const delayNode = audioCtx.createDelay(1.0);

delayNode.delayTime.value = 0.28;

const delayFeedback = audioCtx.createGain();

delayFeedback.gain.value = 0.28;

const delayWet = audioCtx.createGain();

delayWet.gain.value = 0.20;

delayNode.connect(delayFeedback);

delayFeedback.connect(delayNode);

delayNode.connect(delayWet);

delayWet.connect(masterGain);


//reverb?

const convolver = audioCtx.createConvolver();

const reverbWet = audioCtx.createGain();

reverbWet.gain.value = 0.25;


function createReverbImpulse(duration = 1.8, decay = 2.5) {

    const sampleRate = audioCtx.sampleRate;

    const length = Math.floor(sampleRate * duration);

    const impulse = audioCtx.createBuffer(
        2,
        length,
        sampleRate
    );

    for (let channel = 0; channel < 2; channel++) {

        const data = impulse.getChannelData(channel);

        for (let i = 0; i < length; i++) {

            const fade = Math.pow(1 - i / length, decay);

            data[i] = (Math.random() * 2 - 1) * fade;

        }

    }

    return impulse;

}


convolver.buffer = createReverbImpulse();

convolver.connect(reverbWet);

reverbWet.connect(masterGain);

// efectos

function connectVoice(outputNode) {

    outputNode.connect(masterGain);

    outputNode.connect(delayNode);

    outputNode.connect(convolver);

}

//secuenciador

const rows = [

    { name: "Mi5", freq: 659.26, type: "note" },
    { name: "Re5", freq: 587.33, type: "note" },
    { name: "Do5", freq: 523.25, type: "note" },
    { name: "Si4", freq: 493.88, type: "note" },
    { name: "La4", freq: 440.00, type: "note" },
    { name: "Sol4", freq: 392.00, type: "note" },
    { name: "Fa4", freq: 349.23, type: "note" },
    { name: "Mi4", freq: 329.63, type: "note" },
    { name: "Re4", freq: 293.66, type: "note" },
    { name: "Do4", freq: 261.63, type: "note" },

    { name: "Platillo", drum: "hihat", type: "drum" },
    { name: "Caja", drum: "snare", type: "drum" },
    { name: "Bombo", drum: "kick", type: "drum" }

];


const shortTags = {

    piano: "PNO",
    bass: "BAS",
    pluck: "PLK",
    pad: "PAD",

    kick: "KCK",
    snare: "SNR",
    hihat: "HAT"

};


const STEPS = 32;

//sonidos

const sequence = Array.from(

    { length: rows.length },

    () => Array(STEPS).fill(null)

);

// parte html

const gridEl = document.getElementById("grid");

const bpmInput = document.getElementById("bpmInput");

const instSelect = document.getElementById("instSelect");

const delaySlider = document.getElementById("delaySlider");

const reverbSlider = document.getElementById("reverbSlider");

const delayValue = document.getElementById("delayValue");

const reverbValue = document.getElementById("reverbValue");

const estadoGrabacion = document.getElementById("estadoGrabacion");

//variables de control

let playbackTimer = null;

let currentStep = 0;

let isPlaying = false;

let mediaRecorder = null;

let recordedChunks = [];

//crear interfaz/secuenciador

rows.forEach((row, rowIndex) => {

    const label = document.createElement("div");

    label.className = `row-label ${row.type === "drum" ? "drum-label" : ""}`;

    label.textContent = row.name;

    gridEl.appendChild(label);


    for (let step = 0; step < STEPS; step++) {

        const cell = document.createElement("div");

        cell.className = "cell";

        cell.dataset.row = rowIndex;

        cell.dataset.step = step;


        cell.addEventListener("click", async () => {

            await resumeAudio();


            if (sequence[rowIndex][step]) {

                sequence[rowIndex][step] = null;

                cell.className = "cell";

                cell.textContent = "";

                return;

            }


            if (row.type === "note") {

                const instrument = instSelect.value;

                sequence[rowIndex][step] = {
                    instrument: instrument
                };

                cell.className = `cell inst-${instrument}`;

                cell.textContent = shortTags[instrument];

                playNote(row.freq, instrument, 0.35);

            } else {

                sequence[rowIndex][step] = {
                    drum: row.drum
                };

                cell.className = `cell inst-${row.drum}`;

                cell.textContent = shortTags[row.drum];

                playDrum(row.drum);

            }

        });


        gridEl.appendChild(cell);

    }

});

//seleccionar celdas

function getCell(rowIndex, step) {

    return gridEl.querySelector(
        `.cell[data-row="${rowIndex}"][data-step="${step}"]`
    );

}

//activar audio

async function resumeAudio() {

    if (audioCtx.state === "suspended") {

        await audioCtx.resume();

    }

}

//darle play como no

function playNote(freq, instrument, duration = 0.3) {

    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();

    const filter = audioCtx.createBiquadFilter();

    const gain = audioCtx.createGain();


    let actualFrequency = freq;

    let attack = 0.01;

    let release = 0.25;

    let peak = 0.25;

//piano

    if (instrument === "piano") {

        osc.type = "triangle";

        filter.type = "lowpass";

        filter.frequency.setValueAtTime(2200, now);

        peak = 0.32;

        attack = 0.012;

        release = 0.38;

    }

//bajo

    else if (instrument === "bass") {

        osc.type = "sawtooth";

        actualFrequency = freq / 2;

        filter.type = "lowpass";

        filter.frequency.setValueAtTime(650, now);

        peak = 0.24;

        attack = 0.015;

        release = 0.22;

    }

//cuerda

    else if (instrument === "pluck") {

        osc.type = "triangle";

        filter.type = "lowpass";

        filter.frequency.setValueAtTime(3200, now);

        peak = 0.28;

        attack = 0.004;

        release = 0.18;

    }

//ambiente

    else {

        osc.type = "sine";

        filter.type = "lowpass";

        filter.frequency.setValueAtTime(1400, now);

        peak = 0.20;

        attack = 0.18;

        release = 0.65;

    }

//frecuencia

    osc.frequency.setValueAtTime(actualFrequency, now);

    filter.Q.value = instrument === "pluck" ? 1.2 : 0.7;

//volumen envolvente?

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.linearRampToValueAtTime(
        peak,
        now + attack
    );

    gain.gain.setValueAtTime(
        peak,
        now + attack + Math.max(0.03, duration * 0.35)
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + attack + duration + release
    );

//conexiones

    osc.connect(filter);

    filter.connect(gain);

    connectVoice(gain);

//play y pausa

    osc.start(now);

    osc.stop(now + attack + duration + release + 0.03);

}

//sonidos bateria

function playDrum(drum) {

    const now = audioCtx.currentTime;


    // bombo?

    if (drum === "kick") {

        const osc = audioCtx.createOscillator();

        const gain = audioCtx.createGain();


        osc.type = "sine";

        osc.frequency.setValueAtTime(150, now);

        osc.frequency.exponentialRampToValueAtTime(
            42,
            now + 0.16
        );

        gain.gain.setValueAtTime(0.9, now);

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + 0.22
        );

        osc.connect(gain);

        connectVoice(gain);


        osc.start(now);

        osc.stop(now + 0.24);

        return;

    }

    // caja y platillo

    const duration = drum === "snare" ? 0.20 : 0.055;

    const bufferSize = Math.floor(
        audioCtx.sampleRate * duration
    );

    const noiseBuffer = audioCtx.createBuffer(
        1,
        bufferSize,
        audioCtx.sampleRate
    );

    const data = noiseBuffer.getChannelData(0);


    for (let i = 0; i < bufferSize; i++) {

        data[i] = Math.random() * 2 - 1;

    }

    const noise = audioCtx.createBufferSource();

    noise.buffer = noiseBuffer;


    const filter = audioCtx.createBiquadFilter();

    filter.type = "highpass";

    filter.frequency.value = drum === "snare" ? 900 : 6500;

    const gain = audioCtx.createGain();

    gain.gain.setValueAtTime(
        drum === "snare" ? 0.38 : 0.22,
        now
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration
    );

    noise.connect(filter);

    filter.connect(gain);

    connectVoice(gain);

    noise.start(now);

    noise.stop(now + duration);

}

//reproducir secuencia

function playStep(step) {

    rows.forEach((row, rowIndex) => {

        const cell = getCell(rowIndex, step);

        if (cell) {
            cell.classList.add("playing");
        }

        const item = sequence[rowIndex][step];

        if (!item) return;

        if (row.type === "note") {

            playNote(
                row.freq,
                item.instrument,
                0.16
            );

        } else {

            playDrum(item.drum);

        }

    });

    // quitar indicador

    window.setTimeout(() => {

        rows.forEach((row, rowIndex) => {

            const cell = getCell(rowIndex, step);

            if (cell) {
                cell.classList.remove("playing");
            }

        });

    }, Math.max(80, stepDurationMs() * 0.8));

}

// duracion

function stepDurationMs() {

    const bpm = Math.min(
        200,
        Math.max(60, Number(bpmInput.value) || 120)
    );

    return 60000 / bpm / 4;

}

//iniciar reproduccion

async function iniciarSecuencia() {

    await resumeAudio();

    if (isPlaying) return;

    isPlaying = true;

    currentStep = 0;

    estadoGrabacion.textContent =
        "Reproduciendo secuencia...";


    playStep(currentStep);

    currentStep = (currentStep + 1) % STEPS;

    playbackTimer = window.setInterval(() => {

        playStep(currentStep);

        currentStep = (currentStep + 1) % STEPS;

    }, stepDurationMs());

}

//detener reproduccion

function detenerSecuencia() {

    if (playbackTimer !== null) {

        window.clearInterval(playbackTimer);

        playbackTimer = null;

    }

    isPlaying = false;

    currentStep = 0;

    gridEl.querySelectorAll(".cell.playing").forEach(cell => {

        cell.classList.remove("playing");

    });

    if (estadoGrabacion && !mediaRecorder) {

        estadoGrabacion.textContent =
            "Reproducción detenida.";

    }

}

// actualizar

function actualizarVelocidad() {

    if (!isPlaying) return;

    window.clearInterval(playbackTimer);

    playbackTimer = null;

    playbackTimer = window.setInterval(() => {

        playStep(currentStep);

        currentStep = (currentStep + 1) % STEPS;

    }, stepDurationMs());

}

//limpiar secuencia

function limpiarSecuencia() {

    detenerSecuencia();

    for (let row = 0; row < rows.length; row++) {

        for (let step = 0; step < STEPS; step++) {

            sequence[row][step] = null;

            const cell = getCell(row, step);

            if (cell) {

                cell.className = "cell";

                cell.textContent = "";

            }

        }

    }

    estadoGrabacion.textContent =
        "Secuencia limpiada.";

}

//conectar botones?

document.getElementById("playBtn").addEventListener(
    "click",
    iniciarSecuencia
);

document.getElementById("stopBtn").addEventListener(
    "click",
    detenerSecuencia
);

document.getElementById("clearBtn").addEventListener(
    "click",
    limpiarSecuencia
);

bpmInput.addEventListener(
    "change",
    actualizarVelocidad
);

//control del delay

delaySlider.addEventListener("input", () => {

    delayWet.gain.value = Number(delaySlider.value);

    delayValue.textContent =
        Number(delaySlider.value).toFixed(2);

});

//control del reverb

reverbSlider.addEventListener("input", () => {

    reverbWet.gain.value = Number(reverbSlider.value);

    reverbValue.textContent =
        Number(reverbSlider.value).toFixed(2);

});

//grabacion

document.getElementById("recBtn").addEventListener(
    "click",
    async () => {

        const recButton = document.getElementById("recBtn");

        // detener grabacion

        if (
            mediaRecorder &&
            mediaRecorder.state === "recording"
        ) {

            mediaRecorder.stop();

            return;

        }

        await resumeAudio();

        // comporbar compatibilidad?

        if (!window.MediaRecorder) {

            estadoGrabacion.textContent =
                "Tu navegador no permite grabar audio con esta función.";

            return;

        }

        recordedChunks = [];

        const mimeType = [
            "audio/webm;codecs=opus",
            "audio/webm"
        ].find(type => MediaRecorder.isTypeSupported(type));

        try {

            mediaRecorder = mimeType
                ? new MediaRecorder(
                    recordingDestination.stream,
                    { mimeType }
                )
                : new MediaRecorder(
                    recordingDestination.stream
                );

        } catch (error) {

            estadoGrabacion.textContent =
                "No se pudo iniciar la grabación.";

            mediaRecorder = null;

            return;

        }

        // guardar datos de grabacion

        mediaRecorder.addEventListener(
            "dataavailable",
            event => {

                if (
                    event.data &&
                    event.data.size > 0
                ) {

                    recordedChunks.push(event.data);

                }

            }
        );

        // descargar grabacion

        mediaRecorder.addEventListener(
            "stop",
            () => {

                const blob = new Blob(
                    recordedChunks,
                    {
                        type: mediaRecorder.mimeType || "audio/webm"
                    }
                );

                const url = URL.createObjectURL(blob);

                const link = document.createElement("a");

                link.href = url;

                link.download = "MUSICLONE-grabacion.webm";


                document.body.appendChild(link);

                link.click();

                link.remove();

                window.setTimeout(() => {

                    URL.revokeObjectURL(url);

                }, 1000);

                recButton.textContent = "⏺ Grabar";

                recButton.classList.remove("recording");

                estadoGrabacion.textContent =
                    "Grabación descargada.";

                mediaRecorder = null;

            }
        );

        // iniciar grabacion

        mediaRecorder.start();

        recButton.textContent =
            "⏹ Detener grabación";

        recButton.classList.add("recording");


        estadoGrabacion.textContent =
            "Grabando el audio del estudio...como ves?";

    }
);
