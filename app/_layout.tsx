import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Providers } from "../store/Providers";
import { wrapRoot } from "../utils/initSentry";

function RootLayout() {
  return (
    <Providers>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </Providers>
  );
}

export default wrapRoot(RootLayout);

