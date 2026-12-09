Optional dragon texture uploads
================================
Put files here and list them in src/content/site.ts → dragonTextures. Until then the
dragon uses procedural scale and membrane maps generated in code.

scales   (body, head, horns, wing bones)
  scales_color.jpg      base colour / albedo        2048x2048, seamless, dark midnight blue-violet
  scales_normal.jpg     normal map, OpenGL (+Y)     2048x2048, seamless
  scales_roughness.jpg  roughness (white = matte)   2048x2048, seamless

membrane (wings, fin, cheek frills)
  membrane_normal.jpg     leathery skin normal map, OpenGL (+Y), seamless, 1024 or 2048
  membrane_roughness.jpg  optional
