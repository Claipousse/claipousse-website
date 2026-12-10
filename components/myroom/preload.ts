//preload the assets myroom needs the instant we click on it in the menu, same idea as mypc/preload.ts

export const ROOM_MODEL_URL = "/3d/myroom/room.glb";

const MYROOM_URLS = [
  "/sound/myroom/spin.mp3",
  "/icons/back.webp",
  "/icons/info.webp",
];

let assetsPreloaded = false;

export function preloadMyRoomAssets() {
  if (assetsPreloaded) return;
  assetsPreloaded = true;
  for (const url of MYROOM_URLS) {
    fetch(url).then((res) => res.blob()).catch(() => {});
  }
  //drei imported here and not on top so it stays out of the first js load, scene already loaded it anyway
  import("@react-three/drei").then(({ useGLTF }) => useGLTF.preload(ROOM_MODEL_URL)).catch(() => {});
}
