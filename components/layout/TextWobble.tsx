//the 3 noise filters behind the text-wobble class in globals.css, text edges wobble like the hand drawn icons
//mounted once, invisible, any text with the class uses them
//basically it does that lil 3 frame animation but with text, used on settings and myroom

const SEEDS = [1, 7, 13];

export default function TextWobble() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      {SEEDS.map((seed, i) => (
        <filter key={seed} id={`text-wobble-${i + 1}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale={4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </svg>
  );
}
