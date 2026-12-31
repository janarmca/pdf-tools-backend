# Runs INSIDE Kaggle (GPU notebook, internet on). The workflow fills in the scene, resolution and samples before pushing.
import subprocess, sys, os, shutil, glob
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'bpy'], check=True)
SCENE = r'''__SCENE__'''
os.makedirs('/kaggle/working', exist_ok=True); os.chdir('/kaggle/working')
open('lander_scene.py', 'w').write(SCENE)
subprocess.run(['nvidia-smi', '-L'])
subprocess.run([sys.executable, 'lander_scene.py', '--frames', '1-240', '--res', '__RES__', '--samples', '__SAMPLES__', '--out', 'frames'], check=True)
ff = shutil.which('ffmpeg')
if not ff:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'imageio-ffmpeg'], check=True)
    import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff, '-y', '-loglevel', 'error', '-framerate', '24', '-i', 'frames/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', 'lander.mp4'], check=True)
shutil.rmtree('frames', ignore_errors=True); shutil.rmtree('__pycache__', ignore_errors=True)
print('OUTPUT', glob.glob('*'))
