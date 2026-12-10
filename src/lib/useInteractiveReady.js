import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const inBrowser = () => true;
const inStaticPage = () => false;

export function useInteractiveReady() {
  return useSyncExternalStore(subscribe, inBrowser, inStaticPage);
}
