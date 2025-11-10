import * as vscode from 'vscode';

let hasTabsToLeftContext: boolean = false;

function updateHasTabsToLeftContext() {
    const tabGroups = vscode.window.tabGroups;
    const activeTabGroup = tabGroups.activeTabGroup;
    
    if (!activeTabGroup || !activeTabGroup.activeTab) {
        vscode.commands.executeCommand('setContext', 'closeTabsToLeft.hasTabsToLeft', false);
        hasTabsToLeftContext = false;
        return;
    }

    const activeTabIndex = activeTabGroup.tabs.indexOf(activeTabGroup.activeTab);
    const hasTabsToLeft = activeTabIndex > 0;
    
    vscode.commands.executeCommand('setContext', 'closeTabsToLeft.hasTabsToLeft', hasTabsToLeft);
    hasTabsToLeftContext = hasTabsToLeft;
}

export function activate(context: vscode.ExtensionContext) {
    console.log('Extension "close-tabs-to-left" is now active');

    // Update context on activation
    updateHasTabsToLeftContext();

    // Listen to tab changes to update the context
    const tabChangeListener = vscode.window.tabGroups.onDidChangeTabs(() => {
        updateHasTabsToLeftContext();
    });

    // Listen to active tab changes
    const activeTabChangeListener = vscode.window.tabGroups.onDidChangeTabGroups(() => {
        updateHasTabsToLeftContext();
    });

    const disposable = vscode.commands.registerCommand('extension.closeTabsToLeft', async () => {
        try {
            const tabGroups = vscode.window.tabGroups;
            const activeTabGroup = tabGroups.activeTabGroup;
            
            if (!activeTabGroup) {
                return;
            }

            const activeTab = activeTabGroup.activeTab;
            
            if (!activeTab) {
                return;
            }

            // Find the index of the active tab
            const activeTabIndex = activeTabGroup.tabs.indexOf(activeTab);
            
            if (activeTabIndex <= 0) {
                return;
            }

            // Get all tabs to the left of the active tab
            const tabsToClose = activeTabGroup.tabs.slice(0, activeTabIndex);
            
            // Close each tab
            for (const tab of tabsToClose) {
                await vscode.window.tabGroups.close(tab);
            }

            vscode.window.showInformationMessage(`Closed ${tabsToClose.length} tab(s) to the left`);
        } catch (error) {
            vscode.window.showErrorMessage(`Error closing tabs: ${error}`);
        }
    });

    context.subscriptions.push(disposable, tabChangeListener, activeTabChangeListener);
}

export function deactivate() {}

