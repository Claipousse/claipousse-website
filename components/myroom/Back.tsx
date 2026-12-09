//back icone of myroom, top left and similar visually to the settings icon on the right

"use client";
import { useEffect } from "react";
import { useNavigation } from "@/utils/navigation";
import { useMyRoomShowing } from "@/utils/myroomShowing";
import { useT } from "@/utils/traductions";
import styles from "./css/Back.module.css";

const cursorEnter = () => { window.dispatchEvent(new Event("cursor-enter")); };
const cursorLeave = () => { window.dispatchEvent(new Event("cursor-leave")); };

export default function Back() {
  const { cameraTarget, closeMyRoom } = useNavigation();
  const showing = useMyRoomShowing();
  const t = useT();
  const visible = showing && cameraTarget !== "myroom-closing"; //gone right on click

  //once clicked it doesnt get the mouse leave, so the ? cursor is given back when it goes away
  useEffect(() => {
    if (visible) return cursorLeave;
  }, [visible]);

  if (!visible) return null;
  return (
    <button
      type="button"
      className={styles.button}
      onClick={closeMyRoom}
      onMouseEnter={cursorEnter}
      onMouseLeave={cursorLeave}
      aria-label={t.gallery.back}
    >
      <span className={styles.icon} aria-hidden="true" />
      <span className={`${styles.label} text-wobble`}>{t.gallery.back}</span>
    </button>
  );
}
