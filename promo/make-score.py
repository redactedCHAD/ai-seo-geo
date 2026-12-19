"""Original 120 BPM electronic cue and edit-synced sound design. No sampled media."""
import math, random, wave, array
SR=44100
DURATION=24
out=array.array('f',[0.0])*(SR*DURATION)
rng=random.Random(32)
def add(start,duration,fn,volume=1):
    at=int(start*SR)
    for i in range(min(int(duration*SR),len(out)-at)):
        t=i/SR
        out[at+i]+=fn(t,i)*volume
def kick(t,i):
    return math.sin(2*math.pi*(44*t+11*(1-math.exp(-32*t))))*math.exp(-10*t)
def hat(t,i):return rng.uniform(-1,1)*math.exp(-105*t)
def clap(t,i):return rng.uniform(-1,1)*math.exp(-32*t)*(0.4+0.6*math.sin(2*math.pi*1650*t)**2)
for n in range(42):
    t=1.5+n*.5
    add(t,.42,kick,.48 if n%4==0 else .32)
    if n%2:add(t,.16,clap,.15)
    for k in range(2):add(t+k*.25,.08,hat,.035 if k else .055)
    freq=[55,55,65.406,73.416,55,82.407,65.406,49][(n//2)%8]
    add(t,.34,lambda t,i,f=freq:(math.sin(2*math.pi*f*t)+.2*math.sin(4*math.pi*f*t))*math.exp(-12*t)*(1-math.exp(-150*t)),.20)
    if n%2==0:
        f=[440,523.25,659.25,587.33][(n//2)%4]
        add(t+.25,.55,lambda t,i,f=f:(math.sin(2*math.pi*f*t)+.28*math.sin(2*math.pi*f*2*t))*math.exp(-9*t)*(1-math.exp(-100*t)),.08)
# Accelerating paper sweeps and short interface contacts at editorial cuts.
for at in [0,1.5,3,6.7,7,9.7,10,13,16,18,20.5,22]:
    add(at,.6,lambda t,i:math.sin(2*math.pi*(38*t+4*(1-math.exp(-12*t))))*math.exp(-9*t),.34)
    if at>.3:add(at-.27,.27,lambda t,i:rng.uniform(-1,1)*math.sin(math.pi*t/.27)**2,.075)
for at in [10.5,10.8,11.1,16.6,17,17.4,19.2]:
    add(at,.06,lambda t,i:math.sin(2*math.pi*1600*t)*math.exp(-85*t),.09)
# Resolve the last hit into a short warm chord.
for f in [110,220,329.63,440]:add(20.5,3.5,lambda t,i,f=f:math.sin(2*math.pi*f*t)*math.exp(-1.6*t)*(1-math.exp(-30*t)),.06)
pcm=array.array('h')
for i,x in enumerate(out):
    fade=min(1,i/(SR*.025),(len(out)-i)/(SR*.5))
    left=math.tanh(x*1.3)*.78*fade
    delayed=out[i-529] if i>=529 else 0
    right=math.tanh((x*.94+delayed*.06)*1.3)*.78*fade
    pcm.extend([int(left*32767),int(right*32767)])
with wave.open('public/launch-score.wav','wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
print('24-second original stereo score rendered.')
