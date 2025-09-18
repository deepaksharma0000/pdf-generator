import express from "express";
import fs from "fs";
import bodyParser from "body-parser";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Certificate } from "crypto";

const app = express();
app.use(bodyParser.json());

app.post("/generate-pdf", async (req, res) => {
  try {
    const { registerId, email, phone, name, dob, gender, bloodGroup, address } =
      req.body;

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([800, 600]);

    const fontNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const fontTimes = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const fontTimesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    // const frontItalianno = await pdfDoc.embedFont(StandardFonts.frontItalianno);

    page.drawRectangle({
      x: 20,
      y: 20,
      width: 760,
      height: 560,
      borderColor: rgb(0, 0.53, 0.71),
      borderWidth: 20,
    });

    const logoBytes = fs.readFileSync("./assets/msme-log.png");
    const logoImage = await pdfDoc.embedPng(logoBytes);
    const logoDims = logoImage.scale(0.25);
    page.drawImage(logoImage, {
      x: 350,
      y: 460,
      width: logoDims.width,
      height: logoDims.height,
    });

    page.drawText(`Register-Id:-${registerId}`, {
      x: 40,
      y: 550,
      size: 12,
      font: fontNormal,
    });
    page.drawText(`E-Mail:${email}`, {
      x: 40,
      y: 530,
      size: 12,
      font: fontNormal,
    });
    page.drawText(`Phone No.:${phone}`, {
      x: 40,
      y: 510,
      size: 12,
      font: fontNormal,
    });

    page.drawText(address, {
      x: 600,
      y: 550,
      size: 10,
      font: fontNormal,
      lineHeight: 14,
      maxWidth: 160,
    });

    page.drawText("Certificate of Half Marathon", {
      x: 230,
      y: 400,
      size: 28,
      font: fontTimesBold,
      color: rgb(0, 0.53, 0.71),
    });

    page.drawText("This Certificate Persented to", {
      x: 280,
      y: 370,
      size: 14,
      font: fontTimes,
    });

    page.drawText(name, {
      x: 320,
      y: 340,
      size: 24,
      font: fontNormal,
      color: rgb(0.6, 0.4, 0.2),
    });

    page.drawText(
      "     The certificate of achievement is awarded to individuals who have demonstrated outstanding performance in their field. Here’s an example text for a certificate.",
      {
        x: 120,
        y: 300,
        size: 14,
        font: fontNormal,
        lineHeight: 14,
        maxWidth: 580,
      }
    );

    page.drawText(`Date Of Birth : ${dob}`, {
      x: 50,
      y: 120,
      size: 12,
      font: fontNormal,
    });
    page.drawText(`Gender : ${gender}`, {
      x: 320,
      y: 120,
      size: 12,
      font: fontNormal,
    });
    page.drawText(`Blood Group : ${bloodGroup}`, {
      x: 600,
      y: 120,
      size: 12,
      font: fontNormal,
    });

    const now = new Date().toLocaleDateString("en-GB");
    page.drawText(now, { x: 50, y: 80, size: 12, font: fontNormal });
    page.drawText("__________________", {
      x: 50,
      y: 65,
      size: 12,
      font: fontNormal,
    });
    page.drawText("DATE-TIME", { x: 80, y: 50, size: 12, font: fontNormal });
    page.drawText("__________________", {
      x: 600,
      y: 65,
      size: 12,
      font: fontNormal,
    });
    page.drawText("SIGNATURE", { x: 635, y: 50, size: 12, font: fontNormal });

    const sealBytes = fs.readFileSync("./assets/certified.png");
    const sealImage = await pdfDoc.embedPng(sealBytes);
    const sealDims = sealImage.scale(0.06);
    page.drawImage(sealImage, {
      x: 310,
      y: 50,
      width: sealDims.width,
      height: sealDims.height,
    });

    const pdfBytes = await pdfDoc.save();
    const dir = "./pdf-files";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);

    const filePath = `${dir}/${name.replace(" ", "_")}_certificate.pdf`;
    fs.writeFileSync(filePath, pdfBytes);

    res.status(200).json({
      message: " PDF Generated Successfully",
      path: filePath,
      success: true,
    });
  } catch (err) {
    console.log(err);
  }
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server start on Port  http://localhost:${PORT}`);
});
