const DUMMY_ICON_DATA = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PRICE_UPDATE') {
    const { pid, title, price, url, timestamp } = message.payload;

    chrome.storage.local.get([pid], (result) => {
      let productData = result[pid] || {
        pid,
        title,
        url,
        history: [],
        targetPrice: null
      };

      const historyLen = productData.history.length;
      const lastPriceEntry = historyLen > 0 ? productData.history[historyLen - 1] : null;      
      
      // Update history only if price is different than the last recorded price
      if (!lastPriceEntry || lastPriceEntry.price !== price) {
        productData.history.push({ price, timestamp });
        if (productData.history.length > 50) productData.history.shift();

        chrome.storage.local.set({ [pid]: productData }, () => {
          sendResponse({ success: true, productData });

          if (productData.targetPrice && price <= productData.targetPrice) {
            chrome.notifications.create(`drop_${pid}_${timestamp}`, {
              type: 'basic',
              iconUrl: DUMMY_ICON_DATA,
              title: '🎉 Price Drop Alert!',
              message: `${title} has dropped to ₹${price}! (Below your target of ₹${productData.targetPrice})`,
              requireInteraction: true
            });
          }
        });
      } else {
         // Return current data even if price didn't physically change so the widget can render
         sendResponse({ success: true, productData });
      }
    });

    // We must return true to indicate we will call sendResponse asynchronously later
    return true; 
  }
});
