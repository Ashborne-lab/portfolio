Dragon textures
===============
scales_*  : "Dragon Scales 001" by 3dtextures.me — CC0 (public domain), no attribution required.
            https://3dtextures.me/2019/07/24/dragon-scales-001/
            scales_color.jpg is the original base colour recoloured to midnight blue-violet,
            with the ambient-occlusion map baked in. normal / roughness / emission are unchanged.

To swap textures: replace these files (seamless, normal maps in OpenGL +Y convention) or list
new paths in src/content/site.ts → dragonTextures. Wings and fins use a procedural leather map
unless a `membrane` set is listed there.
