const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

const BASE_URL = "http://localhost:3000";
const EXPECTED_TITLE = "Mary Kwawu App";

// --- PAGE LOCATORS MAP ---
const Locators = {
  Nav: {
    Home: By.xpath("//button[contains(., 'Download CV')]"),
    Services: By.css('nav a[href="/services"]'),
    Resume: By.css('nav a[href="/resume"]'),
    Work: By.css('nav a[href="/work"]'),
    Contact: By.css('nav a[href="/contact"]')
  },
  ResumeTabs: {
    Education: By.xpath("//button[contains(., 'Education')]"),
    Skills: By.xpath("//button[contains(., 'Skills')]"),
    About: By.xpath("//button[contains(., 'About me')]")
  },
  Headers: {
    ServicesPage: By.xpath("//h2[contains(., 'Web Development')]"),
    ExperienceTitle: By.xpath("//h3[contains(., 'My experience')]"),
    EducationTitle: By.xpath("//h3[contains(., 'My education')]"),
    SkillsTitle: By.xpath("//h3[contains(., 'My skills')]"),
    AboutTitle: By.xpath("//h3[contains(., 'About me')]"),
    WorkProject: By.xpath("//h2[contains(., 'Quality Assurance project')]"),
    ContactTitle: By.xpath("//h3[contains(., \"Let's work together\")]")
  }
};

// --- AUTOMATION UTILITIES ---
async function waitFor(driver, locator, timeoutMs = 10000) {
  return driver.wait(until.elementLocated(locator), timeoutMs);
}

async function clickWhenReady(driver, locator) {
  const el = await waitFor(driver, locator);
  await el.click();
}

async function verifyTitle(driver) {
  const title = await driver.getTitle();
  if (title !== EXPECTED_TITLE) throw new Error(`Title mismatch. Got "${title}"`);
}

// ... Keep your input & textarea helper functions here unchanged ...

async function runTestSuite() {
  const options = new chrome.Options().addArguments("--start-maximized");
  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();

  let pass = 0, fail = 0;

  // Clean, readable test design matching your original flows
  const tests = [
    {
      name: "Home loads + title",
      fn: async () => {
        await driver.get(`${BASE_URL}/`);
        await waitFor(driver, Locators.Nav.Home);
        await verifyTitle(driver);
      },
    },
    {
      name: "Nav: Services page loads",
      fn: async () => {
        await clickWhenReady(driver, Locators.Nav.Services);
        await driver.wait(until.urlContains("/services"), 5000);
        await waitFor(driver, Locators.Headers.ServicesPage);
        await verifyTitle(driver);
      },
    },
    {
      name: "Nav: Resume page loads + default Experience tab",
      fn: async () => {
        await clickWhenReady(driver, Locators.Nav.Resume);
        await driver.wait(until.urlContains("/resume"), 5000);
        await waitFor(driver, Locators.Headers.ExperienceTitle);
        await verifyTitle(driver);
      },
    },
    {
      name: "Resume tabs: Education / Skills / About switch",
      fn: async () => {
        await clickWhenReady(driver, Locators.ResumeTabs.Education);
        await waitFor(driver, Locators.Headers.EducationTitle);

        await clickWhenReady(driver, Locators.ResumeTabs.Skills);
        await waitFor(driver, Locators.Headers.SkillsTitle);

        await clickWhenReady(driver, Locators.ResumeTabs.About);
        await waitFor(driver, Locators.Headers.AboutTitle);
      },
    },
    {
      name: "Nav: Work page loads",
      fn: async () => {
        await clickWhenReady(driver, Locators.Nav.Work);
        await driver.wait(until.urlContains("/work"), 5000);
        await waitFor(driver, Locators.Headers.WorkProject);
        await verifyTitle(driver);
      },
    }
    // ... Contact form steps mapping to variables similarly
  ];

  try {
    for (const t of tests) {
      console.log(`\n--- ${t.name} ---`);
      try {
        await t.fn();
        pass++;
        console.log(`✅ PASS: ${t.name}`);
      } catch (e) {
        fail++;
        console.error(`❌ FAIL: ${t.name}\n${e.message}`);
      }
    }
  } finally {
    console.log(`\nDone. Passed: ${pass}, Failed: ${fail}`);
    await driver.quit();
  }
}

runTestSuite();