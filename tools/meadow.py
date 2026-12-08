# 들판 바탕화면용 배경음악 — 밝은 앰비언트 루프 (직접 합성, 저작권 걱정 없음)
import sys, numpy as np, lameenc
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
BPM = 88
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(7)

def mtof(m): return 440 * 2 ** ((m - 69) / 12)

# 진행: Fmaj9 - Em7 - Dm9 - Cmaj7(add9) / 각 2마디
CHORDS = [
    [53, 57, 60, 64, 67],   # F A C E G
    [52, 55, 59, 62, 66],   # E G B D F#
    [50, 53, 57, 60, 64],   # D F A C E
    [48, 52, 55, 59, 62],   # C E G B D
]
ROOTS = [41, 40, 38, 36]
CYCLE_BARS = 8
CYCLES = 4
TOTAL = CYCLE_BARS * CYCLES * BAR
N = int(TOTAL * SR)
L = np.zeros(N + SR * 6); R = np.zeros(N + SR * 6)

def add(sig, t, pan=0.0, gain=1.0):
    i = max(0, int(t * SR))
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * l * 1.414
    R[i:i + len(sig)] += sig * gain * r * 1.414

def env(n, a, d_total, rel=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a)
    if rel:
        e *= np.clip((d_total - t) / rel, 0, 1)
    return e

def pad(midi, dur):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR
    f = mtof(midi); s = np.zeros(n)
    for det in (-0.12, 0.0, 0.11):
        ff = f * 2 ** (det / 12)
        for h, a in ((1, 1), (2, .35), (3, .12), (4, .05)):
            s += a * np.sin(2 * np.pi * ff * h * t + rng.random() * 6)
    e = np.minimum(1, t / 1.2) * np.clip((dur + 1.5 - t) / 1.6, 0, 1)
    return s * e * 0.05

def mallet(midi, dur=1.6, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(midi)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2)
    s += 0.35 * bright * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 14)
    s += 0.12 * bright * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 30)
    s *= np.minimum(1, t / 0.003)
    return s * 0.22

def bell(midi, dur=2.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(midi)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6)
    s += 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)
    s += 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 8)
    s *= np.minimum(1, t / 0.002)
    return s * 0.13

def bass(midi, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(midi)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t)
    return s * np.minimum(1, t / 0.02) * np.exp(-t * 1.1) * 0.16

sos_hp = butter(2, 6000, 'hp', fs=SR, output='sos')
def shaker():
    n = int(0.09 * SR); t = np.arange(n) / SR
    s = sosfilt(sos_hp, rng.standard_normal(n)) * np.exp(-t * 55) * np.minimum(1, t / 0.004)
    return s * 0.05

def bird(t0):
    # 짧은 짹짹 2~4번
    for k in range(rng.integers(2, 5)):
        dur = rng.uniform(0.06, 0.12); n = int(dur * SR); t = np.arange(n) / SR
        f0 = rng.uniform(3200, 4200); sweep = rng.uniform(-1500, 1500)
        ph = 2 * np.pi * np.cumsum(f0 + sweep * (t / dur) + 300 * np.sin(2 * np.pi * 38 * t)) / SR
        s = np.sin(ph) * np.sin(np.pi * t / dur) ** 2 * 0.035
        add(s, t0 + k * rng.uniform(0.12, 0.2), pan=rng.uniform(-0.8, 0.8))

# 멜로디 (2~4번째 순환) — C 장조 펜타토닉 위주, 박자 단위 (마디 안 박, 음, 길이)
MEL = [
    (0, 0, 76, 1.5), (0, 1.5, 79, 1), (0, 2.5, 81, 1.5),
    (1, 0, 79, 2), (1, 2, 76, 2),
    (2, 0, 74, 1.5), (2, 1.5, 76, 1), (2, 2.5, 79, 1.5),
    (3, 0, 74, 3),
    (4, 0, 72, 1.5), (4, 1.5, 74, 1), (4, 2.5, 76, 1.5),
    (5, 0, 81, 2), (5, 2, 79, 2),
    (6, 0, 76, 1.5), (6, 1.5, 74, 1), (6, 2.5, 72, 1.5),
    (7, 0, 74, 1), (7, 1, 76, 3),
]

ARP = [0, 2, 1, 3, 4, 3, 2, 1]   # 8분음표 아르페지오 순서
for cyc in range(CYCLES):
    for bar in range(CYCLE_BARS):
        ci = bar // 2
        t_bar = (cyc * CYCLE_BARS + bar) * BAR
        ch = CHORDS[ci]
        if bar % 2 == 0:
            for m in ch[:4]:
                add(pad(m, BAR * 2), t_bar, pan=rng.uniform(-.5, .5))
        # 베이스
        if cyc > 0 or bar >= 4:
            add(bass(ROOTS[ci], BEAT * 2), t_bar)
            add(bass(ROOTS[ci] + 7 if bar % 2 else ROOTS[ci], BEAT * 2), t_bar + BEAT * 2, gain=0.7)
        # 마림바 아르페지오 (한 옥타브 위, 살짝 흔들리는 박자)
        for k in range(8):
            if cyc == 0 and bar < 2 and k % 2: continue
            m = ch[ARP[k]] + 12
            jitter = rng.uniform(-0.008, 0.008)
            vel = 0.75 + 0.25 * (k % 2 == 0) + rng.uniform(-.1, .1)
            add(mallet(m), t_bar + k * BEAT / 2 + jitter, pan=-0.35 + 0.1 * (k % 3), gain=vel)
        # 셰이커 (뒷박)
        if cyc in (1, 2):
            for k in range(8):
                add(shaker(), t_bar + k * BEAT / 2 + 0.005, pan=0.45, gain=1.0 if k % 2 else 0.45)
        # 새소리
        if rng.random() < 0.35:
            bird(t_bar + rng.uniform(0, BAR))
    # 멜로디: 2, 3번째 순환은 벨, 4번째는 한 옥타브 위 반만
    if cyc in (1, 2, 3):
        for b, beat, m, d in MEL:
            if cyc == 3 and b % 2: continue
            t0 = (cyc * CYCLE_BARS + b) * BAR + beat * BEAT
            add(bell(m + (12 if cyc == 3 else 0), d * BEAT + 1.5), t0, pan=0.3, gain=0.9 if cyc < 3 else 0.6)

# 바람 소리 (아주 작게)
sos_lp = butter(2, 500, 'lp', fs=SR, output='sos')
wind = sosfilt(sos_lp, rng.standard_normal(len(L)))
wind *= (0.6 + 0.4 * np.sin(2 * np.pi * np.arange(len(L)) / SR / 9)) * 0.02
L += wind; R += np.roll(wind, 3000)

# 끝 꼬리를 앞에 겹쳐서 끊김 없이 반복되게
def wrap(x):
    y = x[:N].copy(); tail = x[N:]
    y[:len(tail)] += tail
    return y
L = wrap(L); R = wrap(R)

# 잔향
irn = int(2.4 * SR); ti = np.arange(irn) / SR
irL = rng.standard_normal(irn) * np.exp(-ti * 2.6); irR = rng.standard_normal(irn) * np.exp(-ti * 2.6)
def rev(x, ir):
    # 곡 끝부분을 앞에 붙여서 잔향도 끊김 없이 이어지게
    w2 = fftconvolve(np.concatenate([x[-irn:], x]), ir)[irn:irn + N]
    return w2
wet = 0.18
Lr = L + wet * rev(L, irL) / np.sqrt(irn) * 6
Rr = R + wet * rev(R, irR) / np.sqrt(irn) * 6

st = np.stack([Lr, Rr], 1)
st /= np.max(np.abs(st)) / 0.85
st = np.tanh(st * 1.1) / np.tanh(1.1)
pcm = (st * 32767).astype(np.int16)

enc = lameenc.Encoder()
enc.set_bit_rate(128); enc.set_in_sample_rate(SR); enc.set_channels(2); enc.set_quality(2)
mp3 = enc.encode(pcm.tobytes()) + enc.flush()
open(sys.argv[1], 'wb').write(mp3)
print('seconds', round(TOTAL, 1), 'bytes', len(mp3))
