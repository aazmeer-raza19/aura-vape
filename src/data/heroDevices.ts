export interface HeroDevice {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const heroDevices: HeroDevice[] = [
  { id: "1", src: "/hero/device-1.png", alt: "OXVA Xlim Pro vape pod", width: 532, height: 532 },
  { id: "2", src: "/hero/device-2.png", alt: "OXVA carbon fiber vape pod", width: 532, height: 532 },
  { id: "3", src: "/hero/device-3.png", alt: "Uwell Caliburn vape pod", width: 532, height: 532 },
  { id: "4", src: "/hero/device-4.png", alt: "Geekvape vape pod", width: 532, height: 532 },
  { id: "5", src: "/hero/device-5.png", alt: "Vaporesso vape pod", width: 1000, height: 1000 },
];
