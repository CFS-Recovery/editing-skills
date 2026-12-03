import subprocess, sys, os, shutil, numpy as np
# usage: check_audio.py <render> <reference audio or video> [music stem]   (the stem is for ads with a music bed)
FF=next((p for p in (os.environ.get('FFMPEG'),os.path.expanduser('~/.local/bin/ffmpeg')) if p and os.path.exists(p)),None) or shutil.which('ffmpeg') or 'ffmpeg'; SR=16000
def load(p): return np.frombuffer(subprocess.run([FF,'-v','error','-i',p,'-vn','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
a,b=load(sys.argv[1]),load(sys.argv[2]); w=160
env=lambda x:np.sqrt((x[:len(x)//w*w].reshape(-1,w)**2).mean(1))
ea,eb=env(a),env(b); n=min(len(ea),len(eb))
print(f'render {len(a)/SR:.3f}s ref {len(b)/SR:.3f}s corr {np.corrcoef(ea[:n],eb[:n])[0,1]:.5f}')
# music present throughout: level of the music stem over 3 s windows
if len(sys.argv)<4: sys.exit(0)
m=load(sys.argv[3]); e=[20*np.log10(np.sqrt((m[i:i+3*SR]**2).mean())+1e-9) for i in range(0,len(m)-3*SR,3*SR)]
print('music stem dB per 3 s:',' '.join(f'{v:.0f}' for v in e))
