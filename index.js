// WHAT RUNS IN BACKGROUND

async function Worker(tab) {
    // const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) {
        throw new Error("URL not found");
        return;
    }

    // chrome and some sites don't let to inject js
    const invalidURLs = [
        'chrome://',
        'edge://',
        'about:',
        'chrome-extension://',
        'file://'
    ];

    if (invalidURLs.some(URL => tab.url.startsWith(URL))) {
        chrome.action.setBadgeText({ text: "!" });
        chrome.action.setBadgeBackgroundColor({ color: "red" });

        setTimeout(() => chrome.action.setBadgeText({ text: "" }), 1200);
        return;
    }
    
    /* await navigator.clipboard.writeText(tab.url); // doesn't work in background.js(it is totally isolated from webpage) 
    as it requires webpage; background.js can't access dom/clipboard
    to overcome this -> let run background.js(index.js) as in it's place, but we will also
    use navigator.clipboard... ; which requires webpages to run
    so let inject js code in current webpage with the help of chrome's scripting.executeScript() method, passing tab's url and later 
    to use navigator.clip........ */
    /* chrome.scripting.executeScript() => a communication channel/bridge b/w background script and actual webpage; so we can manipulate 
       webpage action(through dom, window, navigator) using scripting;
       flow: background => scripting => webpage/webpage manipulation
    */

    try {
        await chrome.scripting.executeScript({
            "target": { tabId: tab.id }, /*run in current tab */
            func: (url) => {
                navigator.clipboard.writeText(url); /* inject this code */
            },
            args: [tab.url] /* args to pass in func */
        });

        await chrome.action.setBadgeText({ text: "✓" });
        await chrome.action.setBadgeBackgroundColor({ color: "#4CAF50" });
        setTimeout(() => {
            chrome.action.setBadgeText({ text: "" });
        }, 1200);
    }
    catch (err) {
        throw err;
    }
}

chrome.action.onClicked.addListener(Worker);  // click handling

chrome.commands.onCommand.addListener(async (command) => {  /* key press handling */
    if (command == "keyPressed") {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        Worker(tab);
    }
});

