// @ts-check
import { performance } from 'perf_hooks';
const startupLog = (milestone) => console.debug(`Backend main: ${milestone} [${(performance.now() / 1000).toFixed(3)} s since backend process start]`);
startupLog('entry point loaded');
import { BackendApplicationConfigProvider } from '@theia/core/lib/node/backend-application-config-provider';
import * as main from '@theia/core/lib/node/main';

BackendApplicationConfigProvider.set({
    "singleInstance": true,
    "frontendConnectionTimeout": 0,
    "configurationFolder": ".theia",
    "configureProxyFromPreferences": false
});

globalThis.extensionInfo = [
    {
        "name": "@theia/electron",
        "version": "1.77.1"
    },
    {
        "name": "@theia/core",
        "version": "1.77.1"
    },
    {
        "name": "@theia/variable-resolver",
        "version": "1.77.1"
    },
    {
        "name": "@theia/editor",
        "version": "1.77.1"
    },
    {
        "name": "@theia/filesystem",
        "version": "1.77.1"
    },
    {
        "name": "@theia/workspace",
        "version": "1.77.1"
    },
    {
        "name": "@theia/markers",
        "version": "1.77.1"
    },
    {
        "name": "@theia/messages",
        "version": "1.77.1"
    },
    {
        "name": "@theia/outline-view",
        "version": "1.77.1"
    },
    {
        "name": "@theia/monaco",
        "version": "1.77.1"
    },
    {
        "name": "@theia/navigator",
        "version": "1.77.1"
    },
    {
        "name": "@theia/userstorage",
        "version": "1.77.1"
    },
    {
        "name": "@theia/preferences",
        "version": "1.77.1"
    },
    {
        "name": "@theia/process",
        "version": "1.77.1"
    },
    {
        "name": "@theia/file-search",
        "version": "1.77.1"
    },
    {
        "name": "@theia/terminal",
        "version": "1.77.1"
    },
    {
        "name": "zoestudio-core",
        "version": "0.0.0"
    }
];

// Loaded after the configuration has been set, as imports are evaluated first.
// No top-level `await`, so that Electron can load the backend with `require`.
const serverAddress = import('./server.js').then(({ default: serverModule }) => main.start(serverModule()));

serverAddress.then((addressInfo) => {
    if (process && process.send && addressInfo) {
        process.send(addressInfo);
    }
});

globalThis.serverAddress = serverAddress;
