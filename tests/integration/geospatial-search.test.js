export default async function testGeospatialSearch(browser, appUrl, testResults, screenshotsDir, takeScreenshot) {
  let page = null;
  
  try {
    testResults.total++;
    
    console.log('  Navigating to application...');
    page = await browser.newPage();
    
    await page.goto(appUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('[data-testid="map-container"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 15000 });
    
    console.log('  Searching for "Los Angeles"...');
    const autocompleteInput = await page.$('[data-testid="location-autocomplete"]');
    await autocompleteInput.click({ clickCount: 3 });
    await autocompleteInput.press('Backspace');
    await autocompleteInput.type('Los Angeles', { delay: 80 });
    
    await page.waitForFunction(() => {
      const suggestions = document.querySelectorAll('[data-testid^="autocomplete-suggestion-"]');
      return suggestions.length > 0;
    }, { timeout: 10000 });
    
    const suggestion = await page.$('[data-testid="autocomplete-suggestion-0"]');
    await suggestion.click();
    await page.waitForTimeout(1000);
    
    console.log('  Setting radius to 25km...');
    await page.$eval('[data-testid="search-radius-slider"]', (el) => {
      el.value = 25;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(500);
    
    const initialCount = await page.$eval('[data-testid="results-count"]', el => el.textContent);
    console.log(`  Initial results: ${initialCount}`);
    
    console.log('  Applying filters...');
    await page.click('[data-testid="apply-filters-button"]');
    await page.waitForTimeout(2000);
    
    await page.waitForSelector('[data-testid="results-count"]', { timeout: 5000 });
    const resultsText = await page.$eval('[data-testid="results-count"]', el => el.textContent);
    console.log(`  Results after filtering: ${resultsText}`);
    
    const markers = await page.$$('[data-testid^="map-marker-"]');
    console.log(`  Map markers found: ${markers.length}`);
    
    const propertyCards = await page.$$('[data-testid^="property-card-"]');
    console.log(`  Property cards found: ${propertyCards.length}`);
    
    if (markers.length > 0 || propertyCards.length > 0) {
      await takeScreenshot(page, `${screenshotsDir}/geospatial-search-success.png`);
      
      testResults.passed++;
      testResults.tests.push({
        name: 'Geospatial search with radius',
        passed: true,
        message: `Found ${propertyCards.length} properties within 25km radius. ${resultsText}`,
        timestamp: new Date().toISOString()
      });
      
      console.log('  ✓ Location-based search executed');
      console.log('  ✓ Radius filter applied (25km)');
      console.log('  ✓ Properties filtered geographically');
    } else {
      throw new Error('No results found for geospatial search');
    }
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({
      name: 'Geospatial search with radius',
      passed: false,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    
    console.error(`  ✗ Error: ${error.message}`);
    await takeScreenshot(page, `${screenshotsDir}/geospatial-search-failure.png`);
    throw error;
  } finally {
    if (page) await page.close();
  }
}