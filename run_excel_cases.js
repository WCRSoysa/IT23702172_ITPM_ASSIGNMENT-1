const { chromium } = require("playwright");
const ExcelJS = require("exceljs");
const path = require("path");
const fs = require("fs");

const URL = "https://www.swifttranslator.com/";
const HEADER_ROW = 5;

function normalize(text) {
  return (text || "").replace(/\r/g, "").trim();
}

async function getLocators(page) {
  const textareas = page.locator("textarea");
  const count = await textareas.count();

  if (count >= 2) {
    return {
      input: textareas.nth(0),
      output: textareas.nth(1),
    };
  }

  return {
    input: page.locator("textarea, input[type='text'], [contenteditable='true']").first(),
    output: page.locator("textarea, div, p, span").nth(1),
  };
}

async function readOutput(locator) {
  const tag = await locator.evaluate(el => el.tagName.toLowerCase()).catch(() => "div");
  if (tag === "textarea" || tag === "input") {
    return await locator.inputValue();
  }
  return await locator.innerText().catch(async () => await locator.textContent());
}

(async () => {
  const inputFile = path.join(__dirname, "data", "IT23702172_Assignment 1_Test cases.xlsx");
  const outputFile = path.join(__dirname, "data", "IT23702172_Assignment 1_Test cases_AUTO.xlsx");

  if (!fs.existsSync(inputFile)) {
    console.log("❌ Excel file not found in data folder");
    return;
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(inputFile);

  const sheet = workbook.getWorksheet(" Test cases");
  if (!sheet) {
    console.log("❌ Sheet name must be ' Test cases' (with a space at the beginning)");
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: "domcontentloaded" });

  const { input, output } = await getLocators(page);
  await input.waitFor({ state: "visible", timeout: 10000 });

  for (let rowNum = HEADER_ROW + 1; rowNum <= sheet.rowCount; rowNum++) {
    const row = sheet.getRow(rowNum);
    const tcId = row.getCell(1).value;

    if (!tcId || String(tcId).trim() === "") continue;

    const inputText = normalize(row.getCell(4).value);
    if (!inputText) continue;

    await input.fill("");
    await input.fill(inputText);

    let actual = "";
    const start = Date.now();

    while (Date.now() - start < 10000) {
      actual = normalize(await readOutput(output));
      if (actual) break;
      await page.waitForTimeout(200);
    }

    row.getCell(6).value = actual;
    row.getCell(7).value = actual ? "Pass" : "Fail";

    console.log(tcId + " → " + (actual ? "Pass" : "Fail"));
  }

  await workbook.xlsx.writeFile(outputFile);
  await browser.close();

  console.log("✅ DONE!");
  console.log("✅ Output file created:", outputFile);
})();
