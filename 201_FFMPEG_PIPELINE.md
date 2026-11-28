# 201 — FFMPEG RENDERING PIPELINE SPECIFICATION

## 1. Pipeline Stages

1. **PREPARING**: Directory verification (`/renders/tmp`, `/renders/output`), manifest payload validation, FFmpeg binary detection.
2. **BUILD_TIMELINE**: Manifest parsing into visual, narration, background music, subtitle, and watermark track objects.
3. **COMPOSING**: Assembly of FFmpeg `-filter_complex` strings combining color backgrounds, drawtext grids, audio synthesis, and subtitle filters.
4. **RENDERING & ENCODING**: FFmpeg subprocess invocation.
5. **VERIFYING**: Validates MP4 file container structure, duration, and byte size on disk.
6. **READY**: Registers `renderOutput` metadata in database and triggers downstream Publisher upload.

---

## 2. FFmpeg Filtergraph Construction

### Video Chain
```bash
ffmpeg -y -f lavfi -i color=c=0x0f172a:s=1280x720:d=15:r=30 \
       -f lavfi -i sine=f=220:d=15:r=48000 \
       -filter_complex "[0:v]drawgrid=w=40:h=40:t=1:c=0x1e293b@0.4[v1]; \
                        [v1]drawtext=text='G-ENGINE HIGH DEFINITION':fontcolor=0x38bdf8:fontsize=28:x=(w-text_w)/2:y=40[outv]; \
                        [1:a]afade=t=in:ss=0:d=0.5,afade=t=out:st=14.5:d=0.5,loudnorm=I=-16:TP=-1.5:LRA=11[outa]" \
       -map "[outv]" -map "[outa]" \
       -c:v libx264 -preset fast -pix_fmt yuv420p \
       -c:a aac -b:a 192k -ar 48000 -ac 2 \
       renders/output/video.mp4
```

---

## 3. Progress Parsing Regex Patterns

- **Frame**: `frame=\s*(\d+)`
- **FPS**: `fps=\s*([\d.]+)`
- **Bitrate**: `bitrate=\s*([\d.]+\s*\w+\/s|N\/A)`
- **Output Size**: `size=\s*(\d+\s*\w+)`
- **Time**: `time=\s*(\d+):(\d+):([\d.]+)`
- **Encoding Speed**: `speed=\s*([\d.x]+)`
