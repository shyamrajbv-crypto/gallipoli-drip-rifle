#!/usr/bin/env python3
"""
Standalone sound designer & mixer for "The Tin Cans That Saved 80,000 Men".
Synthesizes Gallipoli wind/sea ambience, water drips, tin clinks, Lee-Enfield rifle cracks,
Ottoman counter-fire, and sparse mysterious glockenspiel score, then mixes with voice/voice.mp3
to -14 LUFS integrated, true peak < -1 dBTP into public/mix.wav.
"""
import os
import subprocess
import wave
import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_MP3 = os.path.join(ROOT, "voice", "voice.mp3")
VOICE_WAV = os.path.join(ROOT, "voice", "voice_44k.wav")
OUT_WAV = os.path.join(ROOT, "public", "mix.wav")


def run(cmd):
    subprocess.run(cmd, check=True)


def load_wav(path):
    with wave.open(path, "rb") as wf:
        ch = wf.getnchannels()
        sr = wf.getframerate()
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        raw = raw.reshape(-1, ch).mean(axis=1)
    return raw, sr


def save_wav(path, x, sr=SR):
    x = np.clip(x, -0.99, 0.99)
    pcm = (x * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def add_at(buf, sig, t_sec, gain=1.0):
    i0 = int(round(t_sec * SR))
    if i0 >= len(buf) or i0 + len(sig) <= 0:
        return
    a = max(0, i0)
    b = min(len(buf), i0 + len(sig))
    sa = a - i0
    sb = sa + (b - a)
    buf[a:b] += sig[sa:sb] * gain


def synth_wind_bed(n):
    rng = np.random.default_rng(1915)
    white = rng.standard_normal(n).astype(np.float32)
    # 2-pole lowpass + slow LFO for Gallipoli coastal wind
    b = np.zeros(n, dtype=np.float32)
    y1 = y2 = 0.0
    for i in range(0, n, 4):
        # block-wise simple smoothing
        pass
    # Vectorized IIR approximation via FFT bandpass (70 Hz - 420 Hz)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    filt = np.exp(-((freqs - 180.0) / 140.0) ** 2) * (freqs > 35.0)
    wind = np.fft.irfft(spec * filt, n=n).astype(np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    lfo = 0.65 + 0.35 * np.sin(2 * np.pi * 0.11 * t)
    wind = wind / (np.max(np.abs(wind)) + 1e-6) * lfo * 0.045
    return wind


def synth_drip(dur=0.22, freq=1480.0):
    t = np.arange(int(SR * dur), dtype=np.float32) / SR
    # Classic rising-pitch water droplet plink
    f = freq * (1.0 + 0.55 * (1.0 - np.exp(-t * 38.0)))
    phase = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 28.0) * (1.0 - np.exp(-t * 400.0))
    return np.sin(phase) * env * 0.35


def synth_tin_clink():
    dur = 0.35
    t = np.arange(int(SR * dur), dtype=np.float32) / SR
    sig = (
        0.5 * np.sin(2 * np.pi * 1120 * t) * np.exp(-t * 16)
        + 0.35 * np.sin(2 * np.pi * 2380 * t) * np.exp(-t * 24)
        + 0.25 * np.sin(2 * np.pi * 3890 * t) * np.exp(-t * 32)
    )
    return sig.astype(np.float32) * 0.28


def synth_rifle_shot(distant=False):
    dur = 1.15 if not distant else 0.85
    n = int(SR * dur)
    rng = np.random.default_rng(77 if not distant else 88)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    # Sharp supersonic crack + low body thump + hillside echo
    crack = noise * np.exp(-t * (28.0 if not distant else 16.0))
    thump = np.sin(2 * np.pi * (95.0 - 45.0 * np.minimum(1.0, t * 8)) * t) * np.exp(-t * 18.0)
    echo = np.roll(crack, int(0.18 * SR)) * 0.28 * np.exp(-t * 5.0)
    sig = crack * 0.65 + thump * 0.55 + echo
    if distant:
        spec = np.fft.rfft(sig)
        freqs = np.fft.rfftfreq(n, 1.0 / SR)
        sig = np.fft.irfft(spec * (freqs < 1800.0), n=n).astype(np.float32) * 0.45
    return (sig / (np.max(np.abs(sig)) + 1e-6) * (0.55 if not distant else 0.28)).astype(np.float32)


def synth_whoosh(dur=0.45):
    n = int(SR * dur)
    rng = np.random.default_rng(12)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * t / dur) ** 1.6
    noise = rng.standard_normal(n).astype(np.float32)
    spec = np.fft.rfft(noise)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    bp = np.exp(-((freqs - 520.0) / 360.0) ** 2)
    w = np.fft.irfft(spec * bp, n=n).astype(np.float32)
    return (w / (np.max(np.abs(w)) + 1e-6)) * env * 0.14


def synth_glock_note(freq, dur=1.4):
    t = np.arange(int(SR * dur), dtype=np.float32) / SR
    env = np.exp(-t * 4.2) * (1.0 - np.exp(-t * 300.0))
    return (
        (np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 2.0 * t)) * env * 0.08
    ).astype(np.float32)


def main():
    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)
    # 1. Decode voice.mp3 to 44.1kHz mono WAV and normalize voice to -14 LUFS
    voice_norm = os.path.join(ROOT, "voice", "voice_norm.wav")
    run([
        "ffmpeg", "-y", "-i", VOICE_MP3, "-ar", str(SR), "-ac", "1",
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=7",
        VOICE_WAV,
    ])
    voice, _ = load_wav(VOICE_WAV)
    n = len(voice)

    # 2. Ambience bed (Gallipoli coastal wind)
    bed = synth_wind_bed(n)

    # 3. SFX layer
    sfx = np.zeros(n, dtype=np.float32)
    # Camera transition whooshes
    for ct in [7.1, 13.0, 20.8, 28.8, 34.3, 39.1, 45.2, 51.9, 57.2, 73.2]:
        add_at(sfx, synth_whoosh(), ct - 0.15)
    # Ration tin clinks when Scurry collects & hides tins
    for ct in [22.2, 23.4, 24.6, 26.5, 29.8]:
        add_at(sfx, synth_tin_clink(), ct)
    # Slow-motion water droplets in Shot 10 (58s - 70.5s)
    for dt in np.arange(58.2, 70.6, 1.11):
        add_at(sfx, synth_drip(freq=1450.0 + (dt % 3) * 80.0), float(dt))
    # Rule-of-three Lee-Enfield rifle shots (Shot 8) + Climax shot (71.15s)
    add_at(sfx, synth_rifle_shot(distant=False), 45.58, gain=0.95)
    add_at(sfx, synth_rifle_shot(distant=True), 48.23, gain=0.85)
    add_at(sfx, synth_rifle_shot(distant=True), 49.58, gain=0.75)
    add_at(sfx, synth_rifle_shot(distant=True), 50.28, gain=0.70)
    add_at(sfx, synth_rifle_shot(distant=True), 50.93, gain=0.75)
    add_at(sfx, synth_rifle_shot(distant=False), 71.15, gain=1.0)
    # Ottoman distant counter-fire (Shot 9)
    for ot in [52.4, 53.1, 53.8, 54.6, 55.3, 56.1]:
        add_at(sfx, synth_rifle_shot(distant=True), ot, gain=0.6)

    # 4. Sparse mysterious music-box / glockenspiel underscore (drops out at midnight turn 34.3s, returns softly at 73.2s)
    score = np.zeros(n, dtype=np.float32)
    notes_early = [
        (0.5, 587.33), (2.1, 659.25), (3.8, 523.25), (5.5, 440.0),
        (8.0, 587.33), (10.2, 659.25), (14.0, 493.88), (16.5, 440.0),
        (21.5, 587.33), (24.0, 698.46), (27.0, 659.25), (30.5, 523.25),
    ]
    for nt, nf in notes_early:
        add_at(score, synth_glock_note(nf), nt)
    for nt, nf in [(73.5, 587.33), (75.0, 659.25), (76.6, 880.0)]:
        add_at(score, synth_glock_note(nf, dur=2.0), nt)

    # 5. Duck bed+score lightly under voice, mix & final loudness normalize (-14 LUFS, TP < -1 dBTP)
    mix_raw = voice + bed * 0.55 + score * 0.45 + sfx * 0.65
    raw_path = os.path.join(ROOT, "voice", "mix_raw.wav")
    save_wav(raw_path, mix_raw)
    run([
        "ffmpeg", "-y", "-i", raw_path,
        "-af", "loudnorm=I=-14:TP=-1.2:LRA=4",
        "-ar", str(SR), "-ac", "1",
        OUT_WAV,
    ])
    print("Built", OUT_WAV)


if __name__ == "__main__":
    main()
