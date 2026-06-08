/* 3RD LEVEL - WEB AUDIO API PROCEDURAL SPACE SYNTHESIZER */

document.addEventListener('DOMContentLoaded', () => {
    const musicBtn = document.getElementById('music-toggle-btn');
    const musicStateText = document.getElementById('music-state-text');
    
    let audioCtx = null;
    let masterGain = null;
    let isPlaying = false;
    let synthNodes = [];

    // Initializes the Web Audio API graph
    function initSynth() {
        // Create context
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
        
        // Master Gain Node for volume fades
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);
        
        // 1. Sub-Bass Drone Voice (Low deep frequency)
        const subOsc = audioCtx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(55, audioCtx.currentTime); // A1 note
        
        const subGain = audioCtx.createGain();
        subGain.gain.setValueAtTime(0.35, audioCtx.currentTime);
        
        subOsc.connect(subGain);
        subGain.connect(masterGain);
        subOsc.start();
        synthNodes.push(subOsc);

        // 2. Mid Pad Detuned Voice 1
        const midOsc1 = audioCtx.createOscillator();
        midOsc1.type = 'triangle';
        midOsc1.frequency.setValueAtTime(110.5, audioCtx.currentTime); // A2 detuned
        
        // 3. Mid Pad Detuned Voice 2
        const midOsc2 = audioCtx.createOscillator();
        midOsc2.type = 'sawtooth';
        midOsc2.frequency.setValueAtTime(165, audioCtx.currentTime); // E3 fifth
        
        const midGains = audioCtx.createGain();
        midGains.gain.setValueAtTime(0.08, audioCtx.currentTime); // Keep sawtooth low
        
        // Resonant Lowpass Filter for sweeping effect
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(5, audioCtx.currentTime);
        filter.frequency.setValueAtTime(200, audioCtx.currentTime);

        midOsc1.connect(filter);
        midOsc2.connect(filter);
        filter.connect(midGains);
        midGains.connect(masterGain);
        
        midOsc1.start();
        midOsc2.start();
        synthNodes.push(midOsc1, midOsc2);

        // 4. Low Frequency Oscillator (LFO) to modulate filter sweep
        const lfo = audioCtx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime); // Super slow (12.5 seconds per cycle)
        
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.setValueAtTime(150, audioCtx.currentTime); // Frequency modulation depth
        
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        synthNodes.push(lfo);
    }

    function playMusic() {
        if (!audioCtx) {
            initSynth();
        }
        
        // Resume context if suspended
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        // Smooth fade-in
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.8, audioCtx.currentTime + 1.5);
        
        musicBtn.classList.add('playing');
        musicStateText.textContent = 'ON';
        isPlaying = true;
    }

    function stopMusic() {
        if (!audioCtx) return;
        
        // Smooth fade-out
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.0);
        
        setTimeout(() => {
            if (!isPlaying && audioCtx.state !== 'suspended') {
                // Keep context idle but silent
            }
        }, 1100);

        musicBtn.classList.remove('playing');
        musicStateText.textContent = 'OFF';
        isPlaying = false;
    }

    // Toggle click handler
    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            stopMusic();
        } else {
            playMusic();
        }
    });
});
