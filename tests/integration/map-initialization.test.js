export default async function testMapInitialization(browser, appUrl, testResults, screenshotsDir, takeScreenshot) {
  let page = null;
  
  try {
    testResults.total++;
    
    console.log('  Navigating to application...');
    page = await browser.newPage();
    
    await page.goto(appUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    
    console.log('  Waiting for map container...');
    await page.waitForSelector('[data-testid="map-container"]', { timeout: 10000 });
    console.log('  Map container found.');
    
    console.log('  Waiting for map to load...');
    await page.waitForFunction(() => {
      return window.mapboxMapLoaded === true;
    }, { timeout: 15000 });
    console.log('  Map loaded successfully.');
    
    const mapExists = await page.evaluate(() => {
      return window.mapboxMap !== null && window.mapboxMap !== undefined;
    });
    
    const mapContainerContent = await page.$eval('[data-testid="map-container"]', el => {
      return el.innerHTML.length > 0;
    });
    
    const mapLoadedIndicator = await page.$('[data-testid="map-loaded"]');
    
    if (mapExists && mapContainerContent && mapLoadedIndicator) {
      await takeScreenshot(page, `${screenshotsDir}/map-initialization-success.png`);
      
      testResults.passed++;
      testResults.tests.push({
        name: 'Map initialization',
        passed: true,
        message: 'Map loaded successfully with MapLibre GL JS and OpenStreetMap tiles',
        timestamp: new Date().toISOString()
      });
      
      console.log('  ✓ Map container rendered correctly');
      console.log('  ✓ MapLibre GL JS map instance created');
      console.log('  ✓ OpenStreetMap tiles loaded');
    } else {
      throw new Error('Map initialization incomplete');
    }
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({
      name: 'Map initialization',
      passed: false,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    
    console.error(`  ✗ Error: ${error.message}`);
    await takeScreenshot(page, `${screenshotsDir}/map-init-failure.png`);
    throw error;
  } finally {
    if (page) await page.close();
  }
}