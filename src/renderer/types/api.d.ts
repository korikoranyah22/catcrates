import { CatCratesAPI } from '../../main/preload';

declare global {
  interface Window {
    catcrates: CatCratesAPI;
  }
}

export {};
