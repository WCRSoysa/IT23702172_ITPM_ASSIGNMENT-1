# ITPM Assignment 1 – Playwright Automation

## Project Description
This project automates the testing of the Singlish to Sinhala translation feature available at:
https://www.swifttranslator.com/

Manual test cases were first created in an Excel file.  
Playwright automation reads the test cases, enters Singlish input, captures real-time Sinhala output, and writes the actual output and status back into a new Excel file.

---

## Technologies Used
- Node.js
- Playwright
- ExcelJS
- JavaScript
- Visual Studio Code

---

## Prerequisites
- Node.js (LTS version)
- Google Chrome (or Chromium)

---

## How to Install Dependencies

Open a terminal in the project root folder and run:

```bash
npm install
npx playwright install chromium
