//info button of myroom, bottom right, same look as the back button but mirrored
//opens a lil bubble about the scan, same frame and animation as the settings menu so it reuses its css

"use client";
import { useEffect, useState } from "react";
import { useNavigation } from "@/utils/navigation";
import { useMyRoomShowing } from "@/utils/myroomShowing";
import { useT } from "@/utils/traductions";
import styles from "./css/Info.module.css";
import bubble from "@/components/layout/css/Settings.module.css";

const cursorEnter = () => { window.dispatchEvent(new Event("cursor-enter")); };
const cursorLeave = () => { window.dispatchEvent(new Event("cursor-leave")); };

export default function Info() {
  const { cameraTarget } = useNavigation();
  const showing = useMyRoomShowing();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const visible = showing && cameraTarget !== "myroom-closing"; //leaves with the back button

  //same as Back.tsx, gives the cursor back if it goes away while hovered
  useEffect(() => {
    if (visible) return cursorLeave;
  }, [visible]);

  if (!visible) return null;

  const handleClose = () => setClosing(true);
  const handleAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (closing) {
      setClosing(false);
      setOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.button}
        onClick={() => setOpen(true)}
        onMouseEnter={cursorEnter}
        onMouseLeave={cursorLeave}
        aria-label={t.myroom.info}
      >
        <span className={`${styles.label} text-wobble`}>{t.myroom.info}</span>
        <span className={styles.icon} aria-hidden="true" />
      </button>
      {open && (
        <div
          className={`${bubble.overlay} ${closing ? bubble.closing : ""}`}
          onClick={handleClose}
          onAnimationEnd={handleAnimationEnd}
        >
          <div className={bubble.panel} onClick={(e) => e.stopPropagation()}>
            <button type="button" className={bubble.closeBtn} onClick={handleClose} aria-label="close">
              <span className={`${bubble.icon} ${bubble.close}`} aria-hidden="true" />
            </button>
            <p className={`${styles.text} text-wobble`}>{t.myroom.infoText1}</p>
            <p className={`${styles.text} text-wobble`}>{t.myroom.infoText2}</p>
          </div>
        </div>
      )}
    </>
  );
}
