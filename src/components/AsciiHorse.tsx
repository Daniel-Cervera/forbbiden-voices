"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// ─── FRAMES ────────────────────────────────────────────────────────────────

const WALK_FRAMES = [
  // F0: Apoyo neutro — cuatro patas en tierra
  `
                                   _-#==_
                                  _=%@@@@@@_
                              _-+#@@@@@@@@@@_
                             _#@@@@@@@@@@@@@@#_
            _...............#@@@@@@@@@@-__+@@@=_
          _+@@@@@@@@@#-:-=@@@@@@@@@@@_
_=+@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@-_
*%@@@@@@#:+@@@@@@@@@@@@@@@@@@@@@@@@@@_
   _+:=   #@@@@@@@@@@@@@@@@@@@@@@@@@@._
         _%@@@@@%*=%@@@@@@@@@@@@@@@@@@*._
        _+@@@@+_........._---:_+@@:.:_-*@#_
    _=@@@@@+_                  _@@_      _@_
    _=@+@@=_                   _%@_       _%_
   _@+:_@_                     _-@_        _@_
%@@#  _-@_                      _%-_
      _-@_                       _@+_
        _*#_                       _=-_
  `,
  // F1: Recogimiento — patas delanteras alzando
  `
                                      _==--_
                                   _-%@@@@@#_
                                 _=#@@@@@@@@@=_
                               _*@@@@@@@@@@@@@_
            ................._*%@@@@@@@@_ -@@@@_
         _:=***@@@@@#=:....-@@@@@@@@@@@_
-*....:#@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@_
_=@@@@@@*__@@@@@@@@@@@@@@@@@@@@@@@@@@@_
          _@@@@@@@@@@@@@@@@@@@@@@@@@@+_
          _@@@@@@=:-%@@@@@@@@@@@@@@@@:_
      _-*@@@@%_       _-+***#@@=.:%@@*_
     _#@@@@+_                _@@_    _%@=_
    _@*=@*_                 _-@=_      _:@+_
_@@@%.:@__+@_               _@@-_
   _-@_                     _+#_
   _#-_                     _=@_
   _%@_                      _==_
  `,
  // F2: Impulso — patas traseras empujando
  `
                                    _-==_
                                 _=%@@@@@@_
                              _-+#@@@@@@@@@@_
                            _#@@@@@@@@@@@@@@#=_
          .................*@@@@@@@@@@--+@@@@@@_
        _+@@@@@@@@@%+:-=@@@@@@@@@@@+_
_=+@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@_
*%@@@@@%*:+@@@@@@@@@@@@@@@@@@@@@@@@@@_
   _+:=   *@@@@@@@@@@@@@@@@@@@@@@@@@@._
         _%@@@@@=*=%@@@@@@@@@@@@@@@@@*._
      _=+@@@@+_......._---:_+@@:.:_-*@#_
  _+@@@@@@+_               _-@@_      _@+_
 _=@+@@@=_                 _@@=_       _=@_
_@@@:_+@_                  _-@_         _@_
*@@#   _@_                  _@-_
       _-@+_                 _+@=_
         _**_                  _@-_
  `,
  // F3: Vuelo — máxima extensión en el aire
  `
                                     _-_
                                  _%@@@@@_
                               _:#@@@@@@@@@*_
                              _-@@@@@@@@@@@@@_
                            _-@@@@@@@@*.-@@@@_
         _-#@@@@@@@@@%=-__-+@@@@@@@@@@*_
_=.....:%@@@@@@@@@@@@@@@@@@@@@@@@@@@@@%_
_=%%@@@@@%.%@@@@@@@@@@@@@@@@@@@@@@@@@@_
.._+=....*@@@@@@@@@@@@@@@@@@@@@@@@@@_
........_:@@@@@@%.:@@@@@@@@@@@@@@@@_
....._+@@@@@@@%:.......=*#%@@@%+@@@:_
...._+@@%................_-@@....+@@_
._-:@@@................._%@-.......@#_
..._%#................._*%..........+*_
_@@@+................._+%............*#_
......................_*%_..........._-%-_
......................._+*-............_-_
  `,
  // F4: Descenso — patas delanteras bajando
  `
                                    _--_
                                 _%@@@@@@_
                              _:#@@@@@@@@@*_
                             _-@@@@@@@@@@@@@_
                           _-@@@@@@@@*.-@@@@_
        _-#@@@@@@@@@%=-__-+@@@@@@@@@@*_
_=.....:%@@@@@@@@@@@@@@@@@@@@@@@@@@@@@%_
_=%%@@@@@%.@@@@@@@@@@@@@@@@@@@@@@@@@@_
._+=.....*@@@@@@@@@@@@@@@@@@@@@@@@@@_
.........@@@@@@%.:@@@@@@@@@@@@@@@@_
....._+@@@@@@@%:......=*#%@@@%+@@@:_
.._+@@@@%-...............-@@....+@@_
_@@@@:..@-...............%@-.....@#_
._%@....*%..............*%.........+*_
.*@@+..._+%............+%_
..........*%_...........*@+_
..........._*=_..........+@_
  `,
  // F5: Contacto — patas delanteras plantadas, absorbiendo impacto
  `
                                   _-#=_
                                  _=@@@@@@_
                              _-+#@@@@@@@@@_
                             _#@@@@@@@@@@@@@@_
           _.................@@@@@@@@@@-_+@@@=_
         _+@@@@@@@@@=-:-=@@@@@@@@@@+_
_=+@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@_
*%@@@@@@#:+@@@@@@@@@@@@@@@@@@@@@@@@@_
   _+:=   #@@@@@@@@@@@@@@@@@@@@@@@@@._
         _%@@@@@*=%@@@@@@@@@@@@@@@@@@._
       _+@@@@+_........._--:_+@@:.:-*@#_
   _=@@@@@+_                _@@_    _-@_
   _=@+@=_                  _%@_      _=_
  _@@::@_                    _-@_
%@@#  _-@+_                   _@_
      _+@_                     _-_
       _*_
  `,
];

const SEQUENCE = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1];

// ─── DEGRADADO TÉRMICO ─────────────────────────────────────────────────────
// Espectro: núcleo blanco → amarillo → naranja → rojo → magenta → violeta → azul frío
// Cada fantasma ocupa un rango del espectro. El gradiente CSS va de derecha (caliente,
// cerca del caballo) a izquierda (frío, lejos). Así cada carácter del frame tiene un
// matiz que depende de su posición horizontal — exactamente como una cámara térmica.

type GhostConfig = {
  dx: number;
  op: number;
  hot: string;
  cool: string;
  glow: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
};

const GHOSTS: GhostConfig[] = [
  // ── Zona caliente ────────────────────────────────────────────────────────
  { dx:  -30, op: 0.68, hot: "#ffff55", cool: "#ffee00", glow: "#ffff33", level: 1 },
  { dx:  -62, op: 0.58, hot: "#ffee00", cool: "#ffcc00", glow: "#ffdd22", level: 1 },
  { dx:  -97, op: 0.49, hot: "#ffcc00", cool: "#ffaa00", glow: "#ffbb11", level: 2 },
  // ── Zona media ───────────────────────────────────────────────────────────
  { dx: -155, op: 0.40, hot: "#ffaa00", cool: "#ff7700", glow: "#ff9900", level: 2 },
  { dx: -218, op: 0.34, hot: "#ff8800", cool: "#ff3300", glow: "#ff6600", level: 3 },
  { dx: -278, op: 0.25, hot: "#ff3300", cool: "#cc0000", glow: "#ee2200", level: 4 },
  // ── Zona fría ────────────────────────────────────────────────────────────
  { dx: -335, op: 0.16, hot: "#cc0000", cool: "#880044", glow: "#aa0033", level: 5 },
  { dx: -388, op: 0.10, hot: "#880044", cool: "#440088", glow: "#660066", level: 5 },
  { dx: -437, op: 0.06, hot: "#440088", cool: "#110066", glow: "#330077", level: 6 },
];

// ─── REDUCCIÓN DE CHARS POR NIVEL ──────────────────────────────────────────
// Nivel 1: silueta casi idéntica al original (solo chars más pesados reducidos)
// Nivel 6: solo puntos — ruido frío de fondo
function dimFrame(frame: string, level: 1 | 2 | 3 | 4 | 5 | 6): string {
  switch (level) {
    case 1:
      return frame.replace(/[@]/g, "#").replace(/%/g, "*");
    case 2:
      return frame.replace(/[@%#]/g, "*").replace(/[=+]/g, "+").replace(/_/g, "-");
    case 3:
      return frame.replace(/[@%#*]/g, "*").replace(/[=+_-]/g, ":").replace(/\./g, ".");
    case 4:
      return frame.replace(/[@%#*=+_-]/g, ":").replace(/\./g, ".");
    case 5:
      return frame.replace(/[@%#*=+_-]/g, ":").replace(/\./g, " ");
    case 6:
      return frame.replace(/[^ \n]/g, ".");
  }
}

// ─── COMPONENTE ────────────────────────────────────────────────────────────

const HISTORY_SIZE = GHOSTS.length;

type AnimState = { seqIndex: number; history: number[] };

export default function AsciiWalker() {
  "use no memo"; // patrón .map()+inline-style no analizable por el React Compiler
  const [anim, setAnim] = useState<AnimState>({
    seqIndex: 0,
    history: Array(HISTORY_SIZE).fill(0) as number[],
  });

  useEffect(() => {
    const id = setInterval(() => {
      setAnim((s) => ({
        seqIndex: (s.seqIndex + 1) % SEQUENCE.length,
        history: [SEQUENCE[s.seqIndex], ...s.history].slice(0, HISTORY_SIZE),
      }));
    }, 200);
    return () => clearInterval(id);
  }, []);

  const currentFrame = WALK_FRAMES[SEQUENCE[anim.seqIndex]];

  return (
    <div className="relative">

      {/* ── Estela térmica ASCII ─────────────────────────────────────────── */}
      {GHOSTS.map((g, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="absolute top-0 left-0 pointer-events-none"
          style={{
            transform: `translateX(${g.dx}px)`,
            opacity: g.op,
            // drop-shadow genera el halo de calor alrededor de los caracteres
            filter: `drop-shadow(0 0 4px ${g.glow}) drop-shadow(0 0 9px ${g.glow}88)`,
          }}
        >
          <pre
            className="font-mono text-xs leading-none select-none p-2 whitespace-pre"
            style={{
              // Gradiente horizontal: derecha = caliente (cerca del caballo),
              // izquierda = frío (alejándose en la estela)
              background: `linear-gradient(to left, ${g.hot}, ${g.cool})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip:      "text",
            }}
          >
            {dimFrame(WALK_FRAMES[anim.history[i] ?? 0], g.level)}
          </pre>
        </div>
      ))}

      {/* ── Caballo principal — núcleo blanco caliente ───────────────────── */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 1.3, ease: "easeInOut" }}
        className="relative z-20"
        style={{
          filter:
            "drop-shadow(0 0 6px rgba(255,255,200,0.9)) " +
            "drop-shadow(0 0 14px rgba(255,210,80,0.6))",
        }}
      >
        <pre
          className="font-mono text-platinum text-xs leading-none select-none p-2 whitespace-pre"
          aria-label="Personaje ASCII animado caminando"
          role="img"
        >
          {currentFrame}
        </pre>
      </motion.div>

    </div>
  );
}
