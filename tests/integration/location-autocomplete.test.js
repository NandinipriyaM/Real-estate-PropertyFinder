export default async function testLocationAutocomplete(browser, appUrl, testResults, screenshotsDir, takeScreenshot) {
  let page = null;
  
  try {
    testResults.total++;
    
    console.log('  Navigating to application...');
    page = await browser.newPage();
    
    await page.goto(appUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('[data-testid="location-autocomplete"]', { timeout: 10000 });
    
    console.log('  Typing location "San Francisco"...');
    const autocompleteInput = await page.$('[data-testid="location-autocomplete"]');
    await autocompleteInput.click({ clickCount: 3 });
    await autocompleteInput.press('Backspace');
    await autocompleteInput.type('San Francisco', { delay: 80 });
    
    console.log('  Waiting for autocomplete suggestions...');
    await page.waitForFunction(() => {
      const suggestions = document.querySelectorAll('[data-testid^="autocomplete-suggestion-"]');
      return suggestions.length > 0;
    }, { timeout: 10000 });
    
    const suggestions = await page.$$('[data-testid^="autocomplete-suggestion-"]');
    console.log(`  Found ${suggestions.length} suggestions`);
    
    const firstSuggestionText = await suggestions[0].evaluate(el => el.textContent);
    console.log(`  First suggestion: "${firstSuggestionText.substring(0, 60)}..."`);
    
    console.log('  Clicking first suggestion...');
    await suggestions[0].click();
    await page.waitForTimeout(1000);
    
    const inputValue = await page.$eval('[data-testid="location-autocomplete"]', el => el.value);
    console.log(`  Input value after selection: "${inputValue.substring(0, 60)}..."`);
    
    const suggestionsVisible = await page.evaluate(() => {
      const suggestions = document.querySelectorAll('[data-testid^="autocomplete-suggestion-"]');
      return suggestions.length > 0;
    });
    
    if (inputValue.length > 0 && !suggestionsVisible) {
      await takeScreenshot(page, `${screenshotsDir}/autocomplete-success.png`);
      
      testResults.passed++;
      testResults.tests.push({
        name: 'Location autocomplete',
        passed: true,
        message: `Successfully selected location: ${inputValue.substring(0, 50)}...`,
        timestamp: new Date().toISOString()
      });
      
      console.log('  ✓ Autocomplete suggestions appeared');
      console.log('  ✓ Location selected from Nominatim API');
      console.log('  ✓ Input field populated correctly');
    } else {
      throw new Error('Autocomplete did not function correctly');
    }
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({
      name: 'Location autocomplete',
      passed: false,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    
    console.error(`  ✗ Error: ${error.message}`);
    await takeScreenshot(page, `${screenshotsDir}/autocomplete-failure.png`);
    throw error;
  } finally {
    if (page) await page.close();
  }
}