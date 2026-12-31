# Runs INSIDE Kaggle (GPU notebook, internet on). The workflow fills in the scene, resolution and samples before pushing.
import subprocess, sys, os, shutil, glob
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'bpy'], check=True)
SCENE = r'''__SCENE__'''
os.makedirs('/kaggle/working', exist_ok=True); os.chdir('/kaggle/working')
open('lander_scene.py', 'w').write(SCENE)
subprocess.run(['nvidia-smi', '-L'])
# Kaggle gives two T4 GPUs: render half of the frames on each, in parallel (each process sees only its own GPU).
import json
RES, SAMP, TOTAL = '__RES__', '__SAMPLES__', 240
ngpu = max(1, len([l for l in subprocess.run(['nvidia-smi', '-L'], capture_output=True, text=True).stdout.splitlines() if l.startswith('GPU')]))
chunks = [(i * TOTAL // ngpu + 1, (i + 1) * TOTAL // ngpu) for i in range(ngpu)]
procs = [subprocess.Popen([sys.executable, 'lander_scene.py', '--frames', f'{a}-{b}', '--res', RES, '--samples', SAMP, '--out', 'frames'], env={**os.environ, 'CUDA_VISIBLE_DEVICES': str(i)}) for i, (a, b) in enumerate(chunks)]
codes = [p.wait() for p in procs]
assert all(c == 0 for c in codes), f'render failed: {codes}'
ff = shutil.which('ffmpeg')
if not ff:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'imageio-ffmpeg'], check=True)
    import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff, '-y', '-loglevel', 'error', '-framerate', '24', '-i', 'frames/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', 'lander.mp4'], check=True)
shutil.rmtree('frames', ignore_errors=True); shutil.rmtree('__pycache__', ignore_errors=True)
print('OUTPUT', glob.glob('*'))
