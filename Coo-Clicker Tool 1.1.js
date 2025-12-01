// ==UserScript==
// @name         Aldi Talk Koordinaten-Clicker PRO (Stable UI + Clean Fields)
// @namespace    http://tampermonkey.net/
// @version      2025-12-01-v3
// @description  Autoclicker mit Koordinaten, Zykluszeit, ClickCount, Intervall & Reset
// @author       You
// @match        https://www.alditalk-kundenportal.de/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const STORAGE_KEY = "aldiClickerSettings";
    const RUNNING_KEY = "aldiClickerRunning";

    let settings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    settings.coordinates = settings.coordinates || { x: 0, y: 0 };
    settings.clickCount  = settings.clickCount  || 5;
    settings.interval    = settings.interval    || 400;
    settings.cycleTime   = settings.cycleTime   || 120000;
    settings.resetEnabled = settings.resetEnabled || false;
    settings.resetDelay   = settings.resetDelay   || 0;

    let isRunning = localStorage.getItem(RUNNING_KEY) === "true";
    let cycleTimeout = null;

    // ---------------------------------------------------------
    // UI
    // ---------------------------------------------------------
    const ui = document.createElement("div");
    ui.style.cssText = `
        position: fixed;
        top: 50px;
        left: 50px;
        background: #111;
        color: #0f0;
        font-family: monospace;
        padding: 10px;
        z-index: 999999999;
        border: 1px solid #0f0;
        border-radius: 10px;
        min-width: 260px;
        user-select: none;
        cursor: move;
    `;

    const inputStyle = `
        width: 100%;
        background: #222;
        color: #0f0;
        border: 1px solid #0f0;
        text-align: center;
        padding: 2px;
        border-radius: 4px;
        box-sizing: border-box;
    `;

    ui.innerHTML = `
        <div id="status">Status: OFF</div>
        <div id="coords">Koordinaten: ${settings.coordinates.x}, ${settings.coordinates.y}</div>

        <button id="powerBtn" style="width:100%;background:#222;color:#0f0;
            border:2px solid #0f0;padding:8px;margin:10px 0;font-size:16px;
            font-weight:bold;cursor:pointer;">[ OFF ]</button>

        <div style="margin-top:6px;">
            <label>ClickCount:</label><br>
            <input id="clickCountInput" type="number" value="${settings.clickCount}" style="${inputStyle}">
        </div>

        <div style="margin-top:6px;">
            <label>Intervall (ms):</label><br>
            <input id="intervalInput" type="number" value="${settings.interval}" style="${inputStyle}">
        </div>

        <div style="margin-top:6px;">
            <label>Cycle (ms):</label><br>
            <input id="cycleInput" type="number" value="${settings.cycleTime}" style="${inputStyle}">
        </div>

        <div style="margin-top:6px;">
            <label>
                <input id="resetCheckbox" type="checkbox" ${settings.resetEnabled ? 'checked' : ''}>
                Reset nach Klicks
            </label>
        </div>

        <div style="margin-top:6px;">
            <label>Reset Delay (s):</label><br>
            <input id="resetDelayInput" type="text" value="${settings.resetDelay}" style="${inputStyle}">
        </div>

        <button id="setCoordsBtn" style="width:100%;background:#333;color:#0f0;
            border:1px solid #0f0;padding:5px;margin-top:10px;">Koordinaten setzen</button>

        <button id="testClick" style="width:100%;background:#333;color:#0f0;
            border:1px solid #0f0;padding:5px;margin-top:5px;">Test Click</button>

        <div style="background:#333;margin-top:10px;width:100%;height:10px;">
            <div id="progressFill" style="background:#0f0;width:0%;height:100%;"></div>
        </div>
    `;

    document.body.appendChild(ui);

    // ---------------------------------------------------------
    // Dragging
    // ---------------------------------------------------------
    const drag = { active: false, ox: 0, oy: 0 };
    ui.addEventListener("mousedown", e => {
        if (e.target.tagName !== "BUTTON" && e.target.tagName !== "INPUT") {
            drag.active = true;
            drag.ox = e.offsetX;
            drag.oy = e.offsetY;
        }
    });
    document.addEventListener("mouseup", () => drag.active = false);
    document.addEventListener("mousemove", e => {
        if (drag.active) {
            ui.style.left = (e.clientX - drag.ox) + "px";
            ui.style.top  = (e.clientY - drag.oy) + "px";
        }
    });

    // ---------------------------------------------------------
    // Status + Helpers
    // ---------------------------------------------------------
    function setStatus(t, err=false){
        const el = ui.querySelector("#status");
        el.textContent = "Status: " + t;
        el.style.color = err ? "#f00" : "#0f0";
    }

    function saveSettings(){
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }

    function updateCoords(){
        ui.querySelector("#coords").textContent =
            `Koordinaten: ${settings.coordinates.x}, ${settings.coordinates.y}`;
    }

    function setInputsDisabled(disabled){
        document.getElementById("clickCountInput").disabled = disabled;
        document.getElementById("intervalInput").disabled = disabled;
        document.getElementById("cycleInput").disabled = disabled;
        document.getElementById("resetCheckbox").disabled = disabled;
        document.getElementById("resetDelayInput").disabled = disabled;
        document.getElementById("setCoordsBtn").disabled = disabled;
        document.getElementById("testClick").disabled = disabled;
    }

    function updatePowerButton(){
        const btn = document.getElementById("powerBtn");
        if (isRunning) {
            btn.textContent = "[ ON ]";
            btn.style.background = "#0f0";
            btn.style.color = "#111";
            setInputsDisabled(true);
        } else {
            btn.textContent = "[ OFF ]";
            btn.style.background = "#222";
            btn.style.color = "#0f0";
            setInputsDisabled(false);
        }
    }

    // ---------------------------------------------------------
    // Power Button
    // ---------------------------------------------------------
    document.getElementById("powerBtn").addEventListener("click", () => {
        isRunning = !isRunning;
        localStorage.setItem(RUNNING_KEY, isRunning.toString());

        updatePowerButton();

        if (isRunning) {
            setStatus("Gestartet");
            cycleLoop();
        } else {
            setStatus("OFF");
            if (cycleTimeout) {
                clearTimeout(cycleTimeout);
                cycleTimeout = null;
            }
        }
    });

    // ---------------------------------------------------------
    // Settings speichern bei Änderung
    // ---------------------------------------------------------
    document.getElementById("resetCheckbox").addEventListener("change", e => {
        settings.resetEnabled = e.target.checked;
        saveSettings();
    });

    document.getElementById("resetDelayInput").addEventListener("input", e => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val) && val >= 0 && val <= 10) {
            settings.resetDelay = val;
            saveSettings();
        }
    });

    // ---------------------------------------------------------
    // Koordinaten setzen
    // ---------------------------------------------------------
    let coordMode = false;

    document.getElementById("setCoordsBtn").addEventListener("click", () => {
        coordMode = !coordMode;
        document.getElementById("setCoordsBtn").textContent =
            coordMode ? "Abbrechen" : "Koordinaten setzen";
        setStatus(coordMode ? "Klicke Zielposition…" : "OFF");
    });

    document.addEventListener("click", e => {
        if (coordMode && !ui.contains(e.target)) {
            e.preventDefault();
            e.stopPropagation();
            settings.coordinates = { x: e.clientX, y: e.clientY };
            saveSettings();
            updateCoords();
            setStatus("Koordinaten gesetzt!");
            coordMode = false;
            document.getElementById("setCoordsBtn").textContent = "Koordinaten setzen";
        }
    }, true);

    // ---------------------------------------------------------
    // Klick-Funktion
    // ---------------------------------------------------------
    function clickAt(x, y){
        const target = document.elementFromPoint(x, y);
        if (!target) return;
        ["mousedown","mouseup","click"].forEach(type=>{
            target.dispatchEvent(new MouseEvent(type,{
                bubbles:true, cancelable:true, composed:true,
                clientX:x, clientY:y, view:window
            }));
        });
        if (target.click) target.click();
    }

    function validate(){
        const inter = parseInt(document.getElementById("intervalInput").value);
        if (isNaN(inter) || inter < 50 || inter > 10000){
            setStatus("FEHLER! Intervall ungültig", true);
            return false;
        }
        return true;
    }

    // ---------------------------------------------------------
    // Test Click
    // ---------------------------------------------------------
    document.getElementById("testClick").addEventListener("click", ()=>{
        if (!validate()) return;
        clickAt(settings.coordinates.x, settings.coordinates.y);
        setStatus("Test Click ausgeführt");
    });

    // ---------------------------------------------------------
    // Click Sequence
    // ---------------------------------------------------------
    function startSequence(){
        if (!validate() || !isRunning) return;

        const count = parseInt(document.getElementById("clickCountInput").value);
        const interval = parseInt(document.getElementById("intervalInput").value);

        settings.clickCount = count;
        settings.interval   = interval;
        saveSettings();

        setStatus("Klicke…");

        // Alle Klicks ausführen
        for (let i=0;i<count;i++){
            setTimeout(()=>{
                if (isRunning) {
                    clickAt(settings.coordinates.x, settings.coordinates.y);
                }
            }, i*interval);
        }

        // Reset NACH allen Klicks wenn aktiviert
        if (settings.resetEnabled) {
            const totalClickTime = (count - 1) * interval;
            const resetDelayMs = settings.resetDelay * 1000;
            const totalDelay = totalClickTime + resetDelayMs;

            setTimeout(() => {
                if (isRunning) {
                    setStatus("Reset...");
                    localStorage.setItem(RUNNING_KEY, "true");
                    window.location.reload();
                }
            }, totalDelay);
        }
    }

    // ---------------------------------------------------------
    // Progress Bar
    // ---------------------------------------------------------
    function startProgress(ms){
        const bar = document.getElementById("progressFill");
        let pct = 0;
        const step = 100 / (ms/1000);
        bar.style.width = "0%";
        const iv = setInterval(()=>{
            if (!isRunning) {
                clearInterval(iv);
                bar.style.width = "0%";
                return;
            }
            pct += step;
            bar.style.width = pct + "%";
            if (pct >= 100) clearInterval(iv);
        },1000);
    }

    // ---------------------------------------------------------
    // Zyklus
    // ---------------------------------------------------------
    function cycleLoop(){
        if (!validate() || !isRunning) return;

        settings.cycleTime = parseInt(document.getElementById("cycleInput").value);
        saveSettings();

        startProgress(settings.cycleTime);
        setStatus("Warte…");

        cycleTimeout = setTimeout(()=>{
            if (!isRunning) return;
            startSequence();
            if (!settings.resetEnabled) {
                cycleTimeout = setTimeout(cycleLoop,1500);
            }
        },settings.cycleTime);
    }

    // ---------------------------------------------------------
    // START
    // ---------------------------------------------------------
    updatePowerButton();

    if (isRunning) {
        setStatus("Gestartet");
        cycleLoop();
    } else {
        setStatus("OFF");
    }

})();