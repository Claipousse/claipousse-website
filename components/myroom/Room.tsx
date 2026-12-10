//the 3d scan of my room, own canvas on top of the main one so the room controls never fight with Camera.tsx
//ngl a lot of parts are vibecoded here i made the 3d model 100% myself but the implementation here is very difficult lot of parameter and math i don't know, and i need to have it optimised for desktop and mobile

"use client";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type ComponentRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { integrateSpring, BOUNCE_STIFFNESS, BOUNCE_DAMPING } from "@/utils/animation";
import { useNavigation } from "@/utils/navigation";
import { useMyRoomShowing } from "@/utils/myroomShowing";
import { ROOM_MODEL_URL } from "./preload";

// a lot of parameter i can change easily to adjust
const FOV = 45;
const MAX_DPR = 1.5; //caps very dense screens, the scan texture isnt sharp enough to need more anyway
const VIEW_DIRECTION = new THREE.Vector3(-1, 0.35, 1).normalize(); //starting 3/4 view, about 14° above flat
const TARGET_HEIGHT = 0.37; //the view turns around this height of the room, under the middle so the near floor corner shows at start
const START_DISTANCE_MULT = 0.8; //starts a bit zoomed in compared to the whole room fitting
const MAX_DISTANCE_MULT = 1.15; //max zoom out compared to the whole room fitting
const MIN_DISTANCE = 0.6;
const MAX_POLAR_ANGLE = THREE.MathUtils.degToRad(95); //a bit under the middle of the room height
const FLOOR_MARGIN = 0.1; //camera never goes lower than this, in meters
const DAMPING = 0.08;
const ZOOM_STEP = 0.0006; //zoom per scrolled pixel, one wheel notch is about 100 so around 6%
const ZOOM_SMOOTHING = 12; //how fast the zoom glides to where the wheel asked, higher is snappier
const SPIN_TURNS = 1; //turns while popping in or out, same as the menu and gallery models
const SPAWN_DAMPING = 15; //pop in uses the menu models spring but brakes a bit more, last bounce around 13% over full size instead of 23%, the room fills the screen so it looked harsh

const offset = new THREE.Vector3(); //reused every frame instead of a new one each time

//distance where the whole room fits on screen, whatever the screen shape
function fitDistance(radius: number, fov: number, aspect: number): number {
  const vFov = THREE.MathUtils.degToRad(fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  return radius / Math.sin(Math.min(vFov, hFov) / 2);
}

function RoomModel({ wrapper, closing }: { wrapper: RefObject<HTMLDivElement | null>; closing: boolean }) {
  const { scene } = useGLTF(ROOM_MODEL_URL);
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const invalidate = useThree((state) => state.invalidate);
  const placed = useRef(false);
  const zoomGoal = useRef<number | null>(null); //distance the wheel asked for, null when not zooming
  const spawnGroup = useRef<THREE.Group>(null);
  const spawn = useRef({ value: 0, velocity: 0, settled: false }); //same spring state as Spawn.tsx, 0 is gone 1 is full size
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);

  //the scan is centered on the room in the file, whats behind the window sticks out on one side so we keep the smaller half of each axis
  const { center, radius } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const half = new THREE.Vector3(
      Math.min(-box.min.x, box.max.x),
      (box.max.y - box.min.y) / 2,
      Math.min(-box.min.z, box.max.z),
    );
    return { center: new THREE.Vector3(0, box.min.y + (box.max.y - box.min.y) * TARGET_HEIGHT, 0), radius: half.length() };
  }, [scene]);

  const fit = fitDistance(radius, FOV, width / height);
  const maxDistance = fit * MAX_DISTANCE_MULT;
  //looking from under the middle is ok until the farthest zoom would put the camera under the floor
  const maxPolarAngle = Math.min(MAX_POLAR_ANGLE, Math.PI / 2 + Math.asin(Math.min(1, (center.y - FLOOR_MARGIN) / maxDistance)));

  useLayoutEffect(() => {
    if (placed.current) return;
    placed.current = true;
    camera.position.copy(center).addScaledVector(VIEW_DIRECTION, fit * START_DISTANCE_MULT);
    camera.lookAt(center);
  }, [camera, center, fit]);

  //the wheel is caught before OrbitControls who would jump a whole notch at once, pinch on phone stays his
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (closing || !spawn.current.settled) return; //no zoom while it pops in or out
      const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 800 : e.deltaY; //some mice count in lines or pages
      const from = zoomGoal.current ?? camera.position.distanceTo(center);
      zoomGoal.current = THREE.MathUtils.clamp(from * Math.exp(pixels * ZOOM_STEP), MIN_DISTANCE, maxDistance);
      invalidate();
    };
    el.addEventListener("wheel", onWheel, { capture: true, passive: false });
    return () => el.removeEventListener("wheel", onWheel, { capture: true });
  }, [wrapper, camera, center, maxDistance, invalidate, closing]);

  //glides the camera to the asked distance, slowing down near the end, only redraws while moving
  useFrame((_, delta) => {
    if (zoomGoal.current === null) return;
    const goal = THREE.MathUtils.clamp(zoomGoal.current, MIN_DISTANCE, maxDistance); //the screen may have been resized meanwhile
    offset.copy(camera.position).sub(center);
    let distance = THREE.MathUtils.damp(offset.length(), goal, ZOOM_SMOOTHING, delta);
    if (Math.abs(distance - goal) < 0.001) {
      distance = goal;
      zoomGoal.current = null;
    } else {
      invalidate();
    }
    camera.position.copy(center).addScaledVector(offset.normalize(), distance);
  });

  //the canvas only redraws on demand, so the click on back has to kick the first frame of the shrink
  useEffect(() => {
    if (closing) invalidate();
  }, [closing, invalidate]);

  //pops in and shrinks back with a spin and the springy bounce like the menu and gallery models
  useFrame((_, delta) => {
    const s = spawn.current;
    const group = spawnGroup.current;
    if (!group || (s.settled && !closing) || (closing && s.value === 0)) return;
    if (closing) {
      integrateSpring(s, 0, BOUNCE_STIFFNESS, BOUNCE_DAMPING, delta); //same close as GallerySpawn.tsx
      if (s.value <= 0.02) {
        s.value = 0;
        s.velocity = 0;
      }
    } else {
      integrateSpring(s, 1, BOUNCE_STIFFNESS, SPAWN_DAMPING, delta);
      if (Math.abs(1 - s.value) < 0.001 && Math.abs(s.velocity) < 0.01) { //same tiny threshold as Spawn.tsx so the last step cant be seen
        s.value = 1;
        s.velocity = 0;
        s.settled = true;
      }
    }
    group.scale.setScalar(Math.max(0, s.value));
    group.rotation.y = (1 - s.value) * SPIN_TURNS * Math.PI * 2;
    if (controls.current) controls.current.enabled = s.settled && !closing; //cant turn the view while it animates
    invalidate(); //keeps redrawing until its done, the early return above stops it
  });

  return (
    <>
      <group ref={spawnGroup} scale={0}>
        <primitive object={scene} />
      </group>
      <OrbitControls
        ref={controls}
        target={center}
        enablePan={false}
        enableDamping
        dampingFactor={DAMPING}
        minDistance={MIN_DISTANCE}
        maxDistance={maxDistance}
        maxPolarAngle={maxPolarAngle}
      />
    </>
  );
}

export default function Room() {
  const { cameraTarget } = useNavigation();
  const showing = useMyRoomShowing();
  const wrapper = useRef<HTMLDivElement>(null);

  const closing = cameraTarget === "myroom-closing"; //stays on screen while going back so it can shrink away
  if (!showing || (cameraTarget !== "myroom" && !closing)) return null;
  return (
    <div ref={wrapper} className="fixed inset-0">
      <Canvas
        frameloop="demand"
        dpr={[1, MAX_DPR]}
        flat //scan colors as they are, light is already baked in the texture
        camera={{ fov: FOV, near: 0.05, far: 100 }}
      >
        <Suspense fallback={null}>
          <RoomModel wrapper={wrapper} closing={closing} />
        </Suspense>
      </Canvas>
    </div>
  );
}
