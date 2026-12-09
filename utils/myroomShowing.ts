//tells when myroom shows up, right after the key spin, shared by the back icone in the main scene and the room canvas

"use client";
import { useEffect, useState } from "react";
import { useNavigation } from "./navigation";
import { MYROOM_SPIN_DELAY, MYROOM_SPIN_DURATION } from "./transitionTiming";

export function useMyRoomShowing(): boolean {
  const { cameraTarget } = useNavigation();
  const [showing, setShowing] = useState(false);
  const [seen, setSeen] = useState(cameraTarget);
  if (seen !== cameraTarget) {
    setSeen(cameraTarget);
    if (cameraTarget === "menu") setShowing(false);
  }

  useEffect(() => {
    if (cameraTarget !== "myroom") return;
    const timer = setTimeout(
      () => setShowing(true),
      (MYROOM_SPIN_DELAY + MYROOM_SPIN_DURATION) * 1000
    );
    return () => clearTimeout(timer);
  }, [cameraTarget]);

  return showing;
}
