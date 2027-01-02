# Runs INSIDE Kaggle (GPU notebook, internet on): renders the chosen shots one after another (frames split over all GPUs), one mp4 per shot.
import subprocess, sys, os, shutil, glob
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'bpy'], check=True)
SCENE = r'''__SCENE__'''
os.makedirs('/kaggle/working', exist_ok=True); os.chdir('/kaggle/working')
open('scene.py', 'w').write(SCENE)
RES, SAMP = '__RES__', '__SAMPLES__'
SHOTS = [tuple(int(v) for v in x.split(':')) for x in '__SHOTS__'.split(',')]   # "3:216,5:192" = shot:frames
ngpu = max(1, len([l for l in subprocess.run(['nvidia-smi', '-L'], capture_output=True, text=True).stdout.splitlines() if l.startswith('GPU')]))
ff = shutil.which('ffmpeg')
if not ff:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'imageio-ffmpeg'], check=True)
    import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
for shot, total in SHOTS:
    out = f'frames{shot}'
    chunks = [(i * total // ngpu + 1, (i + 1) * total // ngpu) for i in range(ngpu)]
    procs = [subprocess.Popen([sys.executable, 'scene.py', '--shot', str(shot), '--frames', f'{a}-{b}', '--res', RES, '--samples', SAMP, '--out', out], env={**os.environ, 'CUDA_VISIBLE_DEVICES': str(i)}) for i, (a, b) in enumerate(chunks)]
    codes = [p.wait() for p in procs]
    assert all(c == 0 for c in codes), f'shot {shot} failed: {codes}'
    subprocess.run([ff, '-y', '-loglevel', 'error', '-framerate', '24', '-i', f'{out}/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', f'shot{shot}.mp4'], check=True)
    if os.path.getsize(f'shot{shot}.mp4') > 22 * 1024 * 1024:   # Cloudflare Pages accepts files up to 25 MB: squeeze the shot so the site can still deploy
        subprocess.run([ff, '-y', '-loglevel', 'error', '-framerate', '24', '-i', f'{out}/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', f'shot{shot}.mp4'], check=True)
    shutil.rmtree(out, ignore_errors=True); print('SHOT DONE', shot, flush=True)
shutil.rmtree('__pycache__', ignore_errors=True)
print('OUTPUT', glob.glob('*'))
