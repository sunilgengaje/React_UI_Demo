import bwipjs from "bwip-js";

export function generateBarcodeSVG(text: string, heightMm: number) {
  return bwipjs.toSVG({
    bcid: "code128",
    text,
    scale: 3,
    height: heightMm,
    includetext: true,
    textxalign: "center",
  });
}
