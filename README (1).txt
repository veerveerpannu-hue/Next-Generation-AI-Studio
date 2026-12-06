NEXT-GENERATION AI : GitHub Pages guide

DEPLOY
1. GitHub par naya Public repository banao.
2. Add file > Upload files. Ye saari files repo ke root me daalo: index.html, style.css, script.js, logo.png. Commit karo.
3. Settings > Pages > Source: Deploy from a branch > Branch: main, Folder: / (root) > Save.
4. 1-2 minute baad site yahan khulegi: https://USERNAME.github.io/REPO-NAME/

IMAGES AUR ASSETS (code ya path badalne ki zaroorat nahi)
Bas file repo me upload karo (root me ya kisi bhi folder me), in naamo se:
- logo        : header, hero aur favicon ka logo (png, jpg, webp, svg)
- hero        : hero section ka background photo
- gallery-1, gallery-2, gallery-3 ... : "Showcase" section me apne aap dikhengi
Extension koi bhi chalega: png, jpg, jpeg, webp, avif, gif, svg.
Naam chhote letters me, bina space ke rakho. Same naam ki nayi file upload karoge to purani replace ho jayegi.
Nayi image dikhne me 10 minute tak lag sakte hain (cache).

APNA ALAG ASSET
HTML me <img data-asset="banner"> likho aur banner.jpg upload karo.
Video: <video data-asset="promo" controls></video> (mp4, webm). Audio: <audio data-asset="song" controls></audio> (mp3, wav).

NOTES
- Site GitHub ke public file-list ko ek baar padhti hai (10 minute cache) taaki folder ka path na dena pade.
- Custom domain par ya private repo me files root ya assets/ folder me rakho.
