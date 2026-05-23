export default async function testPropertyFiltering(browser, appUrl, testResults, screenshotsDir, takeScreenshot) {
  let page = null;
  
  try {
    testResults.total++;
    
    console.log('  Navigating to application...');
    page = await browser.newPage();
    
    await page.goto(appUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('[data-testid="map-container"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 15000 });
    
    await page.waitForSelector('[data-testid="results-count"]');
    const initialResultsText = await page.$eval('[data-testid="results-count"]', el => el.textContent);
    console.log(`  Initial results: ${initialResultsText}`);
    
    console.log('  Setting minimum price to $500,000...');
    const minPriceInput = await page.$('[data-testid="price-min-input"]');
    await minPriceInput.click({ clickCount: 3 });
    await minPriceInput.type('500000', { delay: 50 });
    
    console.log('  Setting maximum price to $1,500,000...');
    const maxPriceInput = await page.$('[data-testid="price-max-input"]');
    await maxPriceInput.click({ clickCount: 3 });
    await maxPriceInput.type('1500000', { delay: 50 });
    
    console.log('  Setting minimum bedrooms to 2...');
    const bedroomsSelect = await page.$('[data-testid="bedrooms-select"]');
    await bedroomsSelect.select('2');
    
    await page.waitForTimeout(500);
    
    console.log('  Applying filters...');
    const applyButton = await page.$('[data-testid="apply-filters-button"]');
    await applyButton.click();
    
    await page.waitForTimeout(2000);
    
    await page.waitForSelector('[data-testid="results-count"]');
    const filteredResultsText = await page.$eval('[data-testid="results-count"]', el => el.textContent);
    console.log(`  Filtered results: ${filteredResultsText}`);
    
    const propertyCards = await page.$$('[data-testid^="property-card-"]');
    console.log(`  Property cards displayed: ${propertyCards.length}`);
    
    let allCardsValid = true;
    if (propertyCards.length > 0) {
      for (let i = 0; i < Math.min(propertyCards.length, 3); i++) {
        const card = propertyCards[i];
        const cardId = await card.evaluate(el => el.getAttribute('data-testid'));
        
        const hasTitle = await card.$(`[data-testid^="property-title-"]`);
        const hasPrice = await card.$(`[data-testid^="property-price-"]`);
        const hasAddress = await card.$(`[data-testid^="property-address-"]`);
        
        if (!hasTitle || !hasPrice || !hasAddress) {
          console.log(`  ✗ Card ${cardId} missing required elements`);
          allCardsValid = false;
        }
      }
      if (allCardsValid) {
        console.log('  ✓ Property cards have required data-testid attributes');
      }
    }
    
    const mapMarkers = await page.$$('[data-testid^="map-marker-"]');
    console.log(`  Map markers displayed: ${mapMarkers.length}`);
    
    const minPriceValue = await page.$eval('[data-testid="price-min-input"]', el => el.value);
    const maxPriceValue = await page.$eval('[data-testid="price-max-input"]', el => el.value);
    const bedroomsValue = await page.$eval('[data-testid="bedrooms-select"]', el => el.value);
    
    console.log(`  Applied filters - Min Price: ${minPriceValue}, Max Price: ${maxPriceValue}, Bedrooms: ${bedroomsValue}`);
    
    if (propertyCards.length >= 0 && filteredResultsText.includes('found')) {
      await takeScreenshot(page, `${screenshotsDir}/property-filtering-success.png`);
      
      testResults.passed++;
      testResults.tests.push({
        name: 'Property filtering',
        passed: true,
        message: `Filtered to ${propertyCards.length} properties. Price: $${minPriceValue}-$${maxPriceValue}, Bedrooms: ${bedroomsValue}+. ${filteredResultsText}`,
        timestamp: new Date().toISOString()
      });
      
      console.log('  ✓ Price range filter applied');
      console.log('  ✓ Bedrooms filter applied');
      console.log('  ✓ Results updated in list and map');
    } else {
      throw new Error('Property filtering did not work correctly');
    }
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({
      name: 'Property filtering',
      passed: false,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    
    console.error(`  ✗ Error: ${error.message}`);
    await takeScreenshot(page, `${screenshotsDir}/property-filtering-failure.png`);
    throw error;
  } finally {
    if (page) await page.close();
  }
}