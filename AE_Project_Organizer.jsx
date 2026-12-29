/*
 * AE Project Organizer v0.2.0
 * A safe, open-source After Effects project organizer.
 *
 * Safety rules:
 * - Never deletes project items.
 * - Only moves items that are currently at the project root.
 * - Leaves existing folders and their contents untouched.
 * - Runs the organize action as one undo step.
 */

(function (thisObj) {
    var VERSION = "0.2.0";

    var FOLDERS = {
        comps: "01_Comps",
        video: "02_Video",
        audio: "03_Audio",
        images: "04_Images",
        solids: "05_Solids",
        other: "06_Other"
    };

    var VIDEO_EXTENSIONS = {
        mp4: true, mov: true, avi: true, mkv: true, webm: true,
        mpg: true, mpeg: true, m4v: true, wmv: true, mxf: true
    };

    var AUDIO_EXTENSIONS = {
        wav: true, mp3: true, aac: true, m4a: true, aif: true,
        aiff: true, flac: true, ogg: true, wma: true
    };

    var IMAGE_EXTENSIONS = {
        png: true, jpg: true, jpeg: true, gif: true, tif: true,
        tiff: true, bmp: true, webp: true, psd: true, ai: true,
        eps: true, svg: true, exr: true, dpx: true
    };

    function isFolder(item) {
        return item instanceof FolderItem;
    }

    function isComp(item) {
        return item instanceof CompItem;
    }

    function isFootage(item) {
        return item instanceof FootageItem;
    }

    function extensionOf(name) {
        var dot = name.lastIndexOf(".");
        if (dot < 0 || dot === name.length - 1) {
            return "";
        }
        return name.substring(dot + 1).toLowerCase();
    }

    function categoryFor(item) {
        if (isComp(item)) {
            return "comps";
        }

        if (!isFootage(item)) {
            return "other";
        }

        try {
            if (item.mainSource instanceof SolidSource) {
                return "solids";
            }
        } catch (e) {
            // Continue with extension-based detection.
        }

        var fileName = item.name;
        try {
            if (item.file) {
                fileName = item.file.name;
            }
        } catch (e2) {
            // Keep the project item name.
        }

        var ext = extensionOf(fileName);
        if (VIDEO_EXTENSIONS[ext]) {
            return "video";
        }
        if (AUDIO_EXTENSIONS[ext]) {
            return "audio";
        }
        if (IMAGE_EXTENSIONS[ext]) {
            return "images";
        }
        return "other";
    }

    function isRootItem(item) {
        return item.parentFolder === app.project.rootFolder;
    }

    function isManagedFolder(item) {
        if (!isFolder(item) || !isRootItem(item)) {
            return false;
        }
        for (var key in FOLDERS) {
            if (FOLDERS.hasOwnProperty(key) && item.name === FOLDERS[key]) {
                return true;
            }
        }
        return false;
    }

    function collectProjectItems() {
        var items = [];
        for (var i = 1; i <= app.project.numItems; i++) {
            items.push(app.project.item(i));
        }
        return items;
    }

    function isMissing(item) {
        if (!isFootage(item)) {
            return false;
        }
        try {
            return item.missingFootage === true;
        } catch (e) {
            return false;
        }
    }

    function isUnused(item) {
        if (isFolder(item)) {
            return false;
        }
        try {
            return !item.usedIn || item.usedIn.length === 0;
        } catch (e) {
            return false;
        }
    }

    function scanProject() {
        var result = {
            total: 0,
            rootMovable: 0,
            comps: 0,
            video: 0,
            audio: 0,
            images: 0,
            solids: 0,
            other: 0,
            missing: [],
            unused: []
        };

        var items = collectProjectItems();
        result.total = items.length;

        for (var i = 0; i < items.length; i++) {
            var item = items[i];

            if (isMissing(item)) {
                result.missing.push(item.name);
            }
            if (isUnused(item)) {
                result.unused.push(item.name);
            }

            if (!isRootItem(item) || isFolder(item)) {
                continue;
            }

            var category = categoryFor(item);
            result[category]++;
            result.rootMovable++;
        }

        return result;
    }

    function formatScan(result) {
        var lines = [];
        lines.push("Project items: " + result.total);
        lines.push("Root items ready to organize: " + result.rootMovable);
        lines.push("");
        lines.push("Comps: " + result.comps);
        lines.push("Video: " + result.video);
        lines.push("Audio: " + result.audio);
        lines.push("Images: " + result.images);
        lines.push("Solids: " + result.solids);
        lines.push("Other: " + result.other);
        lines.push("");
        lines.push("Missing footage: " + result.missing.length);
        lines.push("Unused items: " + result.unused.length);
        return lines.join("\n");
    }

    function findOrCreateFolder(name) {
        var items = collectProjectItems();
        for (var i = 0; i < items.length; i++) {
            if (isFolder(items[i]) && isRootItem(items[i]) && items[i].name === name) {
                return items[i];
            }
        }
        return app.project.items.addFolder(name);
    }

    function organizeProject() {
        var items = collectProjectItems();
        var movable = [];
        var needed = {};
        var i;
        var item;
        var category;

        for (i = 0; i < items.length; i++) {
            item = items[i];
            if (!isRootItem(item) || isFolder(item)) {
                continue;
            }
            category = categoryFor(item);
            movable.push({ item: item, category: category });
            needed[category] = true;
        }

        if (movable.length === 0) {
            return 0;
        }

        var folders = {};
        app.beginUndoGroup("AE Project Organizer: Organize");
        try {
            for (var key in needed) {
                if (needed.hasOwnProperty(key)) {
                    folders[key] = findOrCreateFolder(FOLDERS[key]);
                }
            }

            for (i = 0; i < movable.length; i++) {
                movable[i].item.parentFolder = folders[movable[i].category];
            }
        } finally {
            app.endUndoGroup();
        }

        return movable.length;
    }

    function reportText(result) {
        var lines = [];
        lines.push("AE Project Organizer report");
        lines.push("");
        lines.push(formatScan(result));

        if (result.missing.length > 0) {
            lines.push("");
            lines.push("Missing footage:");
            for (var i = 0; i < result.missing.length; i++) {
                lines.push("- " + result.missing[i]);
            }
        }

        if (result.unused.length > 0) {
            lines.push("");
            lines.push("Unused items (report only; nothing was deleted):");
            for (var j = 0; j < result.unused.length; j++) {
                lines.push("- " + result.unused[j]);
            }
        }

        return lines.join("\n");
    }


    function expressionFor(name, amount, frequency) {
        if (name === "Wiggle") {
            return "wiggle(" + frequency + ", " + amount + ");";
        }
        if (name === "Loop Cycle") {
            return "loopOut('cycle');";
        }
        if (name === "Loop Ping-Pong") {
            return "loopOut('pingpong');";
        }
        if (name === "Bounce") {
            return "var amp = " + amount + "; var freq = " + frequency + "; var decay = 5; var n = 0; if (numKeys > 0) { n = nearestKey(time).index; if (key(n).time > time) n--; } if (n === 0) { value; } else { var t = time - key(n).time; var v = velocityAtTime(Math.max(0, key(n).time - thisComp.frameDuration / 10)); value + v * amp / 100 * Math.sin(freq * t * Math.PI * 2) / Math.exp(decay * t); }";
        }
        if (name === "Squash and Stretch") {
            return "var amp = " + amount + "; var freq = " + frequency + "; var s = Math.sin(time * freq * Math.PI * 2) * amp; [value[0] + s, value[1] - s];";
        }
        if (name === "Flicker") {
            return "seedRandom(Math.floor(time * " + frequency + "), true); random(0, 100) < " + amount + " ? value : 0;";
        }
        if (name === "Stop Motion") {
            return "posterizeTime(" + frequency + "); value;";
        }
        if (name === "Orbit") {
            return "var r = " + amount + "; var speed = " + frequency + "; value + [Math.cos(time * speed) * r, Math.sin(time * speed) * r];";
        }
        if (name === "Pendulum") {
            return "value + Math.sin(time * " + frequency + " * Math.PI * 2) * " + amount + ";";
        }
        if (name === "Float") {
            return "value + [0, Math.sin(time * " + frequency + " * Math.PI * 2) * " + amount + "];";
        }
        if (name === "Spin") {
            return "value + time * " + amount + ";";
        }
        return "";
    }

    function selectedProperties() {
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem) || !comp.selectedProperties || comp.selectedProperties.length === 0) {
            return null;
        }
        return comp.selectedProperties;
    }

    function applyExpression(name, amount, frequency) {
        var props = selectedProperties();
        if (!props) {
            throw new Error("Open a composition and select at least one property first.");
        }
        var expression = expressionFor(name, amount, frequency);
        var applied = 0;
        app.beginUndoGroup("AE Project Organizer: Apply Expression");
        try {
            for (var i = 0; i < props.length; i++) {
                if (props[i].canSetExpression) {
                    props[i].expression = expression;
                    applied++;
                }
            }
        } finally {
            app.endUndoGroup();
        }
        return applied;
    }

    function removeExpressions() {
        var props = selectedProperties();
        if (!props) {
            throw new Error("Open a composition and select at least one property first.");
        }
        var removed = 0;
        app.beginUndoGroup("AE Project Organizer: Remove Expressions");
        try {
            for (var i = 0; i < props.length; i++) {
                if (props[i].canSetExpression && props[i].expression !== "") {
                    props[i].expression = "";
                    removed++;
                }
            }
        } finally {
            app.endUndoGroup();
        }
        return removed;
    }

    function buildUI(thisObj) {
        var panel = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", "AE Project Organizer", undefined, { resizeable: true });

        panel.orientation = "column";
        panel.alignChildren = ["fill", "top"];
        panel.spacing = 8;
        panel.margins = 12;

        var title = panel.add("statictext", undefined, "AE Project Organizer v" + VERSION);
        title.alignment = ["center", "top"];

        var tabs = panel.add("tabbedpanel");
        tabs.alignChildren = ["fill", "top"];

        var organizerTab = tabs.add("tab", undefined, "Organizer");
        organizerTab.orientation = "column";
        organizerTab.alignChildren = ["fill", "top"];
        organizerTab.spacing = 8;
        organizerTab.margins = 10;

        var help = organizerTab.add(
            "statictext",
            undefined,
            "Organizes root-level items only. Nothing is deleted.",
            { multiline: true }
        );
        help.alignment = ["fill", "top"];

        var scanButton = organizerTab.add("button", undefined, "Scan Project");
        var organizeButton = organizerTab.add("button", undefined, "Organize Root Items");
        var reportButton = organizerTab.add("button", undefined, "Show Cleanup Report");

        var output = organizerTab.add("edittext", undefined, "Ready. Click Scan Project.", {
            multiline: true,
            readonly: true,
            scrollable: true
        });
        output.preferredSize = [320, 160];

        var expressionTab = tabs.add("tab", undefined, "Expressions");
        expressionTab.orientation = "column";
        expressionTab.alignChildren = ["fill", "top"];
        expressionTab.spacing = 8;
        expressionTab.margins = 10;

        expressionTab.add("statictext", undefined, "Select a property, choose a preset, then apply.");

        var presetList = expressionTab.add("dropdownlist", undefined, [
            "Wiggle", "Bounce", "Squash and Stretch", "Flicker",
            "Stop Motion", "Orbit", "Pendulum", "Float", "Spin",
            "Loop Cycle", "Loop Ping-Pong"
        ]);
        presetList.selection = 0;

        var amountRow = expressionTab.add("group");
        amountRow.orientation = "row";
        amountRow.add("statictext", undefined, "Amount:");
        var amountInput = amountRow.add("edittext", undefined, "30");
        amountInput.characters = 8;

        var frequencyRow = expressionTab.add("group");
        frequencyRow.orientation = "row";
        frequencyRow.add("statictext", undefined, "Frequency:");
        var frequencyInput = frequencyRow.add("edittext", undefined, "2");
        frequencyInput.characters = 8;

        var applyButton = expressionTab.add("button", undefined, "Apply Expression");
        var removeButton = expressionTab.add("button", undefined, "Remove Expression");

        var expressionOutput = expressionTab.add("edittext", undefined, "Tip: Wiggle works on Position; Flicker works on Opacity; Pendulum and Spin work on Rotation.", {
            multiline: true,
            readonly: true,
            scrollable: true
        });
        expressionOutput.preferredSize = [320, 90];

        applyButton.onClick = function () {
            try {
                var amount = parseFloat(amountInput.text);
                var frequency = parseFloat(frequencyInput.text);
                if (isNaN(amount) || isNaN(frequency)) {
                    throw new Error("Amount and Frequency must be numbers.");
                }
                var applied = applyExpression(presetList.selection.text, amount, frequency);
                expressionOutput.text = "Applied " + presetList.selection.text + " to " + applied + " propert" + (applied === 1 ? "y." : "ies.");
            } catch (e) {
                expressionOutput.text = e.toString();
            }
        };

        removeButton.onClick = function () {
            try {
                var removed = removeExpressions();
                expressionOutput.text = "Removed expressions from " + removed + " propert" + (removed === 1 ? "y." : "ies.");
            } catch (e) {
                expressionOutput.text = e.toString();
            }
        };

        scanButton.onClick = function () {
            try {
                output.text = formatScan(scanProject());
            } catch (e) {
                output.text = "Scan failed: " + e.toString();
            }
        };

        organizeButton.onClick = function () {
            try {
                var moved = organizeProject();
                output.text = "Organized " + moved + " root item(s).\n\n" + formatScan(scanProject());
            } catch (e) {
                output.text = "Organize failed: " + e.toString();
            }
        };

        reportButton.onClick = function () {
            try {
                output.text = reportText(scanProject());
            } catch (e) {
                output.text = "Report failed: " + e.toString();
            }
        };

        panel.onResizing = panel.onResize = function () {
            this.layout.resize();
        };

        if (panel instanceof Window) {
            panel.center();
            panel.show();
        } else {
            panel.layout.layout(true);
        }

        return panel;
    }

    buildUI(thisObj);
})(this);
