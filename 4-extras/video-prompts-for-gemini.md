# Gemini prompts used for the three clips (for making more or redoing)

Tips: ask for 16:9, 8 seconds, no audio. If your plan supports first-frame / last-frame control, use the same frame for both so the clip loops. Then crossfade the last second into the first.

## A: Night Neon Avenue (main splash)
Create an 8-second cinematic video, 16:9, 720p or higher, no audio.
Style: stylised anime-inspired cyberpunk city at night. Flat cel-shaded colours with bold dark outlines and two or three tones per surface. Not photorealistic.
Scene: a narrow city avenue in one-point perspective, the vanishing point slightly above centre. Tall teal and navy skyscrapers line both sides, covered in small lit windows in orange, cyan and pink. Neon signs stick out from the walls in cyan, magenta, yellow and green, some tall vertical bars, some wide horizontal panels, with a slight flicker. The road is wet and black, with white lane dashes streaming toward the camera and soft neon reflections. Distant cars show red tail lights and white headlights, and a few glowing flying vehicles pass high up. Light rain, with a magenta haze at the horizon.
Camera: street level, moving straight forward at a constant, slow speed. No cuts, no shake, no zoom changes.
The last frame should closely match the first frame so the clip can loop.
Do not include people, characters, text, letters, logos or watermarks.

## B: Yellow Dawn Skyline
Create an 8-second video, 16:9, 720p or higher, no audio.
Style: flat 2D anime key-art look, thick dark outlines, solid flat colour shapes, no realism, no gradients except in the sky.
Scene: an acid-yellow sky with a large pale-yellow sun disc. Below it a city skyline in three depth layers of dark teal silhouettes, the farthest lightest and the nearest darkest, with orange lit windows that blink slowly. One tall glowing orange tower stands centre-right. Two large dark teal buildings frame the left and right edges in the foreground. Small dark flying cars with orange tail lights cross from left to right. Power cables sway slightly in front, and a few orange embers drift upward.
Camera: a slow, steady horizontal pan to the right with parallax, so the nearer layers move faster than the far ones.
The last frame should closely match the first frame so the clip can loop.
Do not include people, characters, text, logos or watermarks.

## C: Data Tunnel (QuestCon CTF and loading moments)
Create an 8-second video, 16:9, 720p or higher, no audio.
Style: neon wireframe sci-fi, near-black background, strong glow and bloom.
Scene: the camera flies forward at a constant speed through a rectangular tunnel made of evenly spaced glowing rings, alternating cyan and magenta, with an occasional yellow ring. Faint cyan and magenta grid lines run along the walls, floor and ceiling toward a bright cyan glow at the vanishing point. Small bright data packets in magenta, cyan and yellow streak along the walls toward the camera. The camera rolls very slightly, slowly, left and right.
The last frame should closely match the first frame so the clip can loop.
Do not include people, characters, text, letters, logos or watermarks.

## Clean up a new Gemini clip (strip audio, 720p, under 3 MB)
ffmpeg -i new.mp4 -an -vf "scale=1280:720,fps=24" -c:v libx264 -crf 26 -preset slow -movflags +faststart new-clean.mp4
ffmpeg -i new.mp4 -an -vf "scale=1280:720,fps=24" -c:v libvpx-vp9 -b:v 1700k new-clean.webm
