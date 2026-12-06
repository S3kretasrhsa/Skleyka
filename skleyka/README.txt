Положи в images/: photo.jpg, poster1-3.jpg, cover1-2.jpg
Положи в videos/: clip1-3.mp4 (+ .webm по желанию)
Сжатие клипа:  ffmpeg -i in.mp4 -ss 00:00:10 -t 5 -vf "scale=-2:720" -an -c:v libx264 -crf 28 -preset slow -movflags +faststart clip1.mp4
WebM:          ffmpeg -i clip1.mp4 -c:v libvpx-vp9 -crf 36 -b:v 0 -an clip1.webm
Постер:        ffmpeg -i clip1.mp4 -frames:v 1 -q:v 3 poster1.jpg
