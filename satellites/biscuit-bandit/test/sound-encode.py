# Encode the SOUND lane's test WAVs (made by test/sound-test-files.mjs) to Ogg Vorbis
# and MP3 with Blender's own ffmpeg (the only encoder on this box). Scratch only.
# Usage: blender --background --factory-startup --python test/sound-encode.py -- <dir>
import bpy, os, sys
d = sys.argv[sys.argv.index("--") + 1]
for f in sorted(os.listdir(d)):
    if not f.endswith(".wav"):
        continue
    src = os.path.join(d, f)
    stem = f[:-4]
    sc = bpy.context.scene
    se = sc.sequence_editor_create()
    for s in list(se.sequences_all):
        se.sequences.remove(s)
    snd = se.sequences.new_sound(stem, src, 1, 1)
    sc.render.fps = 25
    sc.frame_start = 1
    sc.frame_end = int(snd.frame_final_end)
    stereo = stem.startswith("song")
    sc.render.ffmpeg.audio_mixrate = 44100 if stereo else 22050
    sc.render.ffmpeg.audio_channels = "STEREO" if stereo else "MONO"
    for container, codec, ext, rate in (("OGG", "VORBIS", "ogg", 112), ("MP3", "MP3", "mp3", 128)):
        dst = os.path.join(d, stem + "." + ext)
        bpy.ops.sound.mixdown(filepath=dst, check_existing=False, container=container, codec=codec, format="S16", bitrate=rate if stereo else 64)
        print("ENCODED", dst, os.path.getsize(dst))
