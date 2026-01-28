import React from "react";
import { Document, Page, Text, View, Svg } from "@react-pdf/renderer";

const mmToPt = (mm: number) => mm * 2.83465;

export interface BarcodeLabelPDFProps {
  productName: string;
  price: string | number;
  barcodeValue: string;
  config: {
    labelWidthMm: number;
    labelHeightMm: number;
    barcodeWidthMm: number;
    barcodeHeightMm: number;
    fontSize: number;
  };
  barcodeSVG: string;
}

export const BarcodeLabelPDF: React.FC<BarcodeLabelPDFProps> = ({
  productName,
  price,
  barcodeValue,
  config,
  barcodeSVG,
}) => (
  <Document>
    <Page
      size={[
        mmToPt(config.labelWidthMm),
        mmToPt(config.labelHeightMm),
      ]}
      style={{ padding: 4 }}
    >
      <View>
        <Text style={{ fontSize: config.fontSize }}>{productName}</Text>
        <Text style={{ fontSize: config.fontSize }}>₹ {price}</Text>
        <Svg
          width={mmToPt(config.barcodeWidthMm)}
          height={mmToPt(config.barcodeHeightMm)}
          dangerouslySetInnerHTML={{ __html: barcodeSVG }}
        />
      </View>
    </Page>
  </Document>
);
