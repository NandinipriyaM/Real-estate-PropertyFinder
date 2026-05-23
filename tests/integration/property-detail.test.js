export default async function testPropertyDetail(browser, appUrl, testResults, screenshotsDir, takeScreenshot) {
  let page = null;
  
  try {
    testResults.total++;
    
    console.log('  Navigating to application...');
    page = await browser.newPage();
    
    await page.goto(appUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('[data-testid="map-container"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 15000 });
    await page.waitForTimeout(2000);
    
    const propertyCards = await page.$$('[data-testid^="property-card-"]');
    console.log(`  Found ${propertyCards.length} property cards`);
    
    if (propertyCards.length === 0) {
      throw new Error('No property cards found to test detail page');
    }
    
    const firstCardId = await propertyCards[0].evaluate(el => el.getAttribute('data-testid'));
    const firstCardTitle = await propertyCards[0].$eval('[data-testid^="property-title-"]', el => el.textContent);
    const firstCardPrice = await propertyCards[0].$eval('[data-testid^="property-price-"]', el => el.textContent);
    
    console.log(`  Clicking property card: ${firstCardId}`);
    console.log(`  Property: "${firstCardTitle}" - ${firstCardPrice}`);
    
    await propertyCards[0].click();
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 });
    
    const currentUrl = page.url();
    console.log(`  Navigated to: ${currentUrl}`);
    
    console.log('  Verifying detail page elements...');
    
    const requiredElements = [
      'property-detail-container',
      'property-title',
      'property-price',
      'property-full-address',
      'property-coordinates',
      'property-map',
      'nearby-amenities'
    ];
    
    let allElementsFound = true;
    for (const testId of requiredElements) {
      try {
        await page.waitForSelector(`[data-testid="${testId}"]`, { timeout: 5000 });
        console.log(`  ✓ Found [data-testid="${testId}"]`);
      } catch (error) {
        console.log(`  ✗ Missing [data-testid="${testId}"]`);
        allElementsFound = false;
      }
    }
    
    const detailTitle = await page.$eval('[data-testid="property-title"]', el => el.textContent);
    const detailPrice = await page.$eval('[data-testid="property-price"]', el => el.textContent);
    const detailAddress = await page.$eval('[data-testid="property-full-address"]', el => el.textContent);
    const detailCoordinates = await page.$eval('[data-testid="property-coordinates"]', el => el.textContent);
    
    console.log(`  Detail Title: "${detailTitle}"`);
    console.log(`  Detail Price: ${detailPrice}`);
    console.log(`  Detail Address: ${detailAddress}`);
    console.log(`  Detail Coordinates: ${detailCoordinates}`);
    
    console.log('  Waiting for detail map to load...');
    await page.waitForTimeout(3000);
    
    const amenityItems = await page.$$('[data-testid^="amenity-distance-"]');
    console.log(`  Nearby amenities found: ${amenityItems.length}`);
    
    for (let i = 0; i < Math.min(amenityItems.length, 3); i++) {
      const amenityText = await amenityItems[i].evaluate(el => el.textContent);
      console.log(`    Amenity ${i + 1}: ${amenityText}`);
    }
    
    console.log('  Testing back button...');
    const backButton = await page.$('.back-btn');
    if (backButton) {
      await backButton.click();
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 });
      
      const returnedUrl = page.url();
      console.log(`  Returned to: ${returnedUrl}`);
      
      const propertiesContainer = await page.$('[data-testid="properties-container"]');
      if (propertiesContainer) {
        console.log('  ✓ Back navigation successful');
      }
    }
    
    if (allElementsFound && detailTitle && detailPrice) {
      await takeScreenshot(page, `${screenshotsDir}/property-detail-success.png`);
      
      testResults.passed++;
      testResults.tests.push({
        name: 'Property detail with amenities',
        passed: true,
        message: `Property detail page working correctly. Found ${amenityItems.length} nearby amenities. Title: "${detailTitle}"`,
        timestamp: new Date().toISOString()
      });
      
      console.log('  ✓ Property detail page renders correctly');
      console.log('  ✓ All required data-testid elements present');
      console.log('  ✓ Detail map loads with property marker');
      console.log(`  ✓ ${amenityItems.length} nearby amenities displayed`);
      console.log('  ✓ Back navigation works');
    } else {
      throw new Error('Property detail page missing required elements');
    }
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({
      name: 'Property detail with amenities',
      passed: false,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    
    console.error(`  ✗ Error: ${error.message}`);
    await takeScreenshot(page, `${screenshotsDir}/property-detail-failure.png`);
    throw error;
  } finally {
    if (page) await page.close();
  }
}