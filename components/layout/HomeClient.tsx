"use client";
//again bonnie blue's team import
import dynamic from "next/dynamic";
import { NavigationProvider } from "@/utils/navigation";
import { BackgroundMusicProvider } from "@/utils/backgroundMusic";
import { IntroProvider } from "@/utils/intro";
import { TraductionsProvider } from "@/utils/traductions";
import type { Locale } from "@/utils/traductions/locale";
import Intro from "./Intro";
import Detail from "@/components/gallery/Detail";
import GalleryPreload from "@/components/gallery/GalleryPreload";
import Fade from "@/components/mypc/Fade";
import Boot from "@/components/mypc/Boot";
import Desktop from "@/components/mypc/Desktop";
import PreloadTrigger from "@/components/mypc/PreloadTrigger";
import MyRoomPreloadTrigger from "@/components/myroom/PreloadTrigger";
import Back from "@/components/myroom/Back";
import Info from "@/components/myroom/Info";
import Cursor from "./Cursor";
import Settings from "./Settings";
import TextWobble from "./TextWobble";
import WarningMobile from "./WarningMobile";
import BackgroundVideo from "./BackgroundVideo";

const Scene = dynamic(() => import("@/components/scene/Scene"), { ssr: false });
const Room = dynamic(() => import("@/components/myroom/Room"), { ssr: false });

export default function HomeClient({ initialLocale }: { initialLocale: Locale }) {
  return (
    <TraductionsProvider initialLocale={initialLocale}>
      <IntroProvider>
        <NavigationProvider>
          <BackgroundMusicProvider>
            <main className="w-screen h-dvh">
              <TextWobble />
              <BackgroundVideo />
              <Cursor />
              <Settings />
              <Scene />
              <Room />
              <Back />
              <Info />
              <Detail />
              <GalleryPreload />
              <PreloadTrigger />
              <MyRoomPreloadTrigger />
              <Fade />
              <Boot />
              <Desktop />
            </main>
            <WarningMobile />
            <Intro />
          </BackgroundMusicProvider>
        </NavigationProvider>
      </IntroProvider>
    </TraductionsProvider>
  );
}