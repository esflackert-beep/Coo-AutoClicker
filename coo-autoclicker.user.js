// ==UserScript==
// @name         Koordinaten-Clicker PRO
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Autoclicker mit Koordinaten, Zykluszeit, ClickCount & Intervall
// @author       Coo-Tools
// @match        https://*/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const STORAGE_KEY = "cooClickerSettings";
    let settings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    settings.coordinates = settings.coordinates || { x: 0, y: 0 };
    settings.clickCount  = settings.clickCount  || 5;
    settings.interval    = settings.interval    || 400;
    settings.cycleTime   = settings.cycleTime   || 120000;

    let isRunning = false;
    let cycleInterval = null;

    const ui = document.createElement("div");
    ui.style.cssText = `
        position: fixed; top: 50px; left: 50px; background: #111; color: #0f0;
        font-family: monospace; padding: 10px; z-index: 999999999;
        border: 1px solid #0f0; border-radius: 10px; min-width: 260px;
        user-select: none; cursor: move;
    `;

    const inputStyle = `width: 100%; background: #222; color: #0f0; border: 1px solid #0f0;
        text-align: center; padding: 2px; border-radius: 4px; box-sizing: border-box;`;

    ui.innerHTML = `
        <div id="status">Status: Bereit</div>
        <div id="coords">Koordinaten: ${settings.coordinates.x}, ${settings.coordinates.y}</div>
        <div style="margin-top:6px;"><label>ClickCount:</label><br>
            <input id="clickCountInput" type="number" value="${settings.clickCount}" style="${inputStyle}"></div>
        <div style="margin-top:6px;"><label>Intervall (ms):</label><br>
            <input id="intervalInput" type="number" value="${settings.interval}" style="${inputStyle}"></div>
        <div style="margin-top:6px;"><label>Cycle (ms):</label><br>
            <input id="cycleInput" type="number" value="${settings.cycleTime}" style="${inputStyle}"></div>
        <button id="setCoordsBtn" style="width:100%;background:#333;color:#0f0;border:1px solid #0f0;padding:5px;margin-top:10px;">Koordinaten setzen</button>
        <button id="testClick" style="width:100%;background:#333;color:#0f0;border:1px solid #0f0;padding:5px;margin-top:5px;">Test-Click</button>
        <button id="startBtn" style="width:100%;background:#333;color:#0f0;border:1px solid #0f0;padding:5px;margin-top:5px;">Start</button>
        <button id="stopBtn" style="width:100%;background:#333;color:#0f0;border:1px solid #0f0;padding:5px;margin-top:5px;">Stop</button>
    `;

    document.body.appendChild(ui);

    function saveSettings() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }

    function updateStatus(msg) {
        document.getElementById("status").textContent = `Status: ${msg}`;
    }

    function updateCoords() {
        document.getElementById("coords").textContent = `Koordinaten: ${settings.coordinates.x}, ${settings.coordinates.y}`;
    }

    function clickAtCoords(x, y) {
        const element = document.elementFromPoint(x, y);
        if (element) {
            const event = new MouseEvent('click', {
                view: window, bubbles: true, cancelable: true,
                clientX: x, clientY: y
            });
            element.dispatchEvent(event);
            return true;
        }
        return false;
    }

    async function performClickCycle() {
        for (let i = 0; i < settings.clickCount; i++) {
            clickAtCoords(settings.coordinates.x, settings.coordinates.y);
            updateStatus(`Clicking ${i+1}/${settings.clickCount}`);
            await new Promise(resolve => setTimeout(resolve, settings.interval));
        }
        updateStatus("Cycle complete");
    }

    document.getElementById("setCoordsBtn").addEventListener("click", () => {
        updateStatus("Klicke auf gewünschte Position...");
        const handler = (e) => {
            settings.coordinates = { x: e.clientX, y: e.clientY };
            updateCoords();
            saveSettings();
            updateStatus("Koordinaten gesetzt!");
            document.removeEventListener("click", handler, true);
        };
        document.addEventListener("click", handler, true);
    });

    document.getElementById("testClick").addEventListener("click", () => {
        clickAtCoords(settings.coordinates.x, settings.coordinates.y);
        updateStatus("Test-Click ausgeführt!");
    });

    document.getElementById("startBtn").addEventListener("click", () => {
        if (isRunning) return;
        isRunning = true;
        updateStatus("Running...");
        performClickCycle();
        cycleInterval = setInterval(performClickCycle, settings.cycleTime);
    });

    document.getElementById("stopBtn").addEventListener("click", () => {
        isRunning = false;
        if (cycleInterval) clearInterval(cycleInterval);
        updateStatus("Gestoppt");
    });

    document.getElementById("clickCountInput").addEventListener("change", (e) => {
        settings.clickCount = parseInt(e.target.value);
        saveSettings();
    });

    document.getElementById("intervalInput").addEventListener("change", (e) => {
        settings.interval = parseInt(e.target.value);
        saveSettings();
    });

    document.getElementById("cycleInput").addEventListener("change", (e) => {
        settings.cycleTime = parseInt(e.target.value);
        saveSettings();
    });

    // Drag functionality
    let isDragging = false;
    let dragOffset = { x: 0, y: 0 };

    ui.addEventListener("mousedown", (e) => {
        isDragging = true;
        dragOffset = { x: e.clientX - ui.offsetLeft, y: e.clientY - ui.offsetTop };
    });

    document.addEventListener("mousemove", (e) => {
        if (isDragging) {
            ui.style.left = (e.clientX - dragOffset.x) + "px";
            ui.style.top = (e.clientY - dragOffset.y) + "px";
        }
    });

    document.addEventListener("mouseup", () => { isDragging = false; });

    console.log("Coo-AutoClicker loaded!");
})();
