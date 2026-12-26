#!/usr/bin/env bash
# Genera las imágenes una por una. Salta las que ya existen.
cd "$(dirname "$0")/.."
SK=~/.claude/skills/site-cinematografico/scripts
export PYTHONUTF8=1
STYLE="Cinematic low-key photograph, at least two thirds of the frame pure near-black (#0C0A0C) with every edge dissolving into black, a single hard deep-red side light, almost no other color, fine skin texture. The tattoo is fully healed black ink. No text, no letters, no watermark, no border, no frame, no blood, no wounds, no needles, no tattoo machine."
gen() { # nombre aspecto prompt
  ls fonte/$1.* >/dev/null 2>&1 && { echo "ya existe $1"; return; }
  for i in 1 2; do
    python "$SK/or_image.py" --modelo bytedance-seed/seedream-5-5 --resolucao 2K --aspect "$2" --saida "fonte/$1.png" --prompt "$3" && return
    ls fonte/$1.* >/dev/null 2>&1 && return
    sleep 45
  done
  echo "FALLO $1"
}
for n in "$@"; do case $n in
 piel) gen piel 3:4 "Extreme close-up of bare, clean, untattooed human skin on the inner forearm, the skin fills the central 70 percent of the frame as a broad smooth area facing the camera, vertical, medium tan skin evenly and fairly brightly lit in the center with a soft deep-red rim light on one side, edges falling into pure near-black #0C0A0C. No tattoo, no hands, no text, no watermark.";;
 brazo) gen brazo 3:4 "Studio product photograph of one bare, clean, untattooed human forearm and relaxed hand, inner side facing the camera, placed vertically in the center with the elbow leaving the bottom of the frame and the hand at the top, the whole arm clearly visible with space at both sides, medium-fair skin lit softly and brightly from the front, subtle red rim light on one edge, on a perfectly flat pure black #000000 background. No tattoo, no jewelry, no text, no watermark, no shadows on the background.";;
 fineline) gen fineline 4:5 "$STYLE Fine line tattoo style: a delicate death's-head moth with a thin crescent moon, very thin clean single-needle lines and tiny dotwork, on the inner forearm of an adult.";;
 tradicional) gen tradicional 4:5 "$STYLE American traditional tattoo style: a coiled snake biting around a dagger, thick bold black outlines, solid black shading and flat deep red accents, on the outer upper arm of an adult.";;
 realismo) gen realismo 4:5 "$STYLE Black and grey photorealistic tattoo style: a highly detailed human skull with a rose, smooth tonal shading and volume, one tiny white highlight, on the shoulder and upper arm of an adult.";;
 blackwork) gen blackwork 4:5 "$STYLE Blackwork tattoo style: an ornamental serpent with large solid black masses, sharp pointed geometric finials and stipple dotwork, covering the upper back of an adult seen from behind.";;
 g-calavera) gen g-calavera 4:5 "$STYLE Engraving-style tattoo of a cracked human skull with ornamental pointed dotwork, on the back of an adult's hand and wrist, hand resting on black leather.";;
 g-serpiente) gen g-serpiente 3:4 "$STYLE Tattoo of a viper with engraved scales winding along a whole adult leg from thigh to knee, one small amber-red eye.";;
 g-polilla) gen g-polilla 1:1 "$STYLE Dotwork tattoo of a large death's-head moth centered on an adult's sternum-high upper chest, just below the collarbones, modest framing showing only collarbones and upper chest.";;
 g-daga) gen g-daga 3:4 "$STYLE Bold engraving tattoo of a dagger with a serpent, along the forearm of an adult whose other hand wears a black nitrile glove.";;
 g-rosa) gen g-rosa 4:3 "$STYLE Dotwork rose tattoo with black leaves and one deep red bloom, on the side of an adult's neck and shoulder, face not visible.";;
 g-ojo) gen g-ojo 4:3 "$STYLE Surreal tattoo of a single open eye with engraved rays and three falling ink drops, on an adult's outer forearm resting on a dark table.";;
 h-espalda) gen h-espalda 16:9 "Ultra wide cinematic composition. The background is flat pure black #0C0A0C with no visible wall or room. Bare clean untattooed upper back of an adult seen from behind, perfectly centered, broad smooth evenly lit medium-tan skin in the middle of the frame, shoulders dissolving into black at both sides, hard deep-red rim light on the right shoulder, soft warm light on the center of the back. No tattoo, no clothes straps, no text, no watermark.";;
 h-fineline) gen h-fineline 16:9 "Ultra wide cinematic composition. The background is flat pure black #0C0A0C with no visible wall or room. $STYLE Fine line death's-head moth and thin crescent moon tattoo on an adult forearm that enters from the right edge; the whole left half of the frame is empty pure black.";;
 h-tradicional) gen h-tradicional 16:9 "Ultra wide cinematic composition. The background is flat pure black #0C0A0C with no visible wall or room. $STYLE American traditional coiled snake and dagger tattoo with flat red accents on an adult shoulder and upper arm placed in the right half; the whole left half of the frame is empty pure black.";;
 h-realismo) gen h-realismo 16:9 "Ultra wide cinematic composition. The background is flat pure black #0C0A0C with no visible wall or room. $STYLE Black and grey realistic skull and rose tattoo on an adult shoulder placed in the right half; the whole left half of the frame is empty pure black.";;
 h-blackwork) gen h-blackwork 16:9 "Ultra wide cinematic composition. The background is flat pure black #0C0A0C with no visible wall or room. $STYLE Large blackwork ornamental serpent tattoo with solid black masses on an adult back seen from behind, placed in the right half; the whole left half of the frame is empty pure black.";;
esac; done
