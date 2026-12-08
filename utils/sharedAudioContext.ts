//single shared AudioContext for the whole site, used by backgroundMusic.tsx and mypcBootSound.ts
//having 2 separate realtime AudioContext instances running at once was suspected of causing audio glitches after a while

"use client";

let ctx: AudioContext | null = null;

export function getSharedAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    pauseWhenHidden(ctx);
  }
  return ctx;
}

//on mobile the music kept playing with the browser or insta in background, so we pause it when the page is hidden and resume it when we come back, only if it was playing before
function pauseWhenHidden(context: AudioContext) {
  let wasRunning = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      wasRunning = context.state === "running";
      void context.suspend();
    } else if (wasRunning) {
      void context.resume();
    }
  });
}
