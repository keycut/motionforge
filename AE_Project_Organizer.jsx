/*
 * AE Project Organizer v0.5.0
 * A safe, open-source After Effects project organizer.
 *
 * Safety rules:
 * - Never deletes project items.
 * - Only moves items that are currently at the project root.
 * - Leaves existing folders and their contents untouched.
 * - Runs the organize action as one undo step.
 */

(function (thisObj) {
    var VERSION = "0.5.0";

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

    function fallbackExpressionProperties(name) {
        var comp = activeComp();
        var layers = comp.selectedLayers;
        if (!layers || layers.length === 0) {
            return null;
        }
        var propertyName = "ADBE Position";
        if (name === "Flicker") {
            propertyName = "ADBE Opacity";
        } else if (name === "Pendulum" || name === "Spin") {
            propertyName = "ADBE Rotate Z";
        } else if (name === "Squash and Stretch") {
            propertyName = "ADBE Scale";
        }
        var props = [];
        for (var i = 0; i < layers.length; i++) {
            var transform = layers[i].property("ADBE Transform Group");
            if (transform) {
                var prop = transform.property(propertyName);
                if (prop) {
                    props.push(prop);
                }
            }
        }
        return props.length ? props : null;
    }

    function applyExpression(name, amount, frequency) {
        var props = selectedProperties() || fallbackExpressionProperties(name);
        if (!props) {
            throw new Error("Open a composition and select a layer or property first.");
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
            var comp = activeComp();
            props = [];
            var names = ["ADBE Position", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity", "ADBE Anchor Point"];
            for (var l = 0; l < comp.selectedLayers.length; l++) {
                var transform = comp.selectedLayers[l].property("ADBE Transform Group");
                if (transform) {
                    for (var n = 0; n < names.length; n++) {
                        var prop = transform.property(names[n]);
                        if (prop) props.push(prop);
                    }
                }
            }
            if (props.length === 0) props = null;
        }
        if (!props) {
            throw new Error("Open a composition and select a layer or property first.");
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


    function activeComp() {
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem)) {
            throw new Error("Open a composition first.");
        }
        return comp;
    }

    function selectedLayers() {
        var comp = activeComp();
        if (!comp.selectedLayers || comp.selectedLayers.length === 0) {
            throw new Error("Select at least one layer first.");
        }
        return comp.selectedLayers;
    }

    function setAnchorPoint(horizontal, vertical) {
        var comp = activeComp();
        var layers = selectedLayers();
        var changed = 0;
        app.beginUndoGroup("AE Project Organizer: Set Anchor Point");
        try {
            for (var i = 0; i < layers.length; i++) {
                var layer = layers[i];
                var transformGroup = layer.property("ADBE Transform Group");
                if (!transformGroup || !transformGroup.property("ADBE Anchor Point")) {
                    continue;
                }
                var rect;
                try {
                    rect = layer.sourceRectAtTime(comp.time, false);
                } catch (rectError) {
                    continue;
                }
                var oldAnchor = transformGroup.property("ADBE Anchor Point").value;
                var position = transformGroup.property("ADBE Position");
                var oldPosition = position.value;
                var scale = transformGroup.property("ADBE Scale").value;
                var newAnchor = [
                    rect.left + rect.width * horizontal,
                    rect.top + rect.height * vertical
                ];
                if (oldAnchor.length > 2) {
                    newAnchor.push(oldAnchor[2]);
                }
                var rotation = 0;
                try { rotation = transformGroup.property("ADBE Rotate Z").value * Math.PI / 180; } catch (rotationError) {}
                var localDelta = [
                    (newAnchor[0] - oldAnchor[0]) * scale[0] / 100,
                    (newAnchor[1] - oldAnchor[1]) * scale[1] / 100
                ];
                var delta = [
                    localDelta[0] * Math.cos(rotation) - localDelta[1] * Math.sin(rotation),
                    localDelta[0] * Math.sin(rotation) + localDelta[1] * Math.cos(rotation)
                ];
                var newPosition = [oldPosition[0] + delta[0], oldPosition[1] + delta[1]];
                if (oldPosition.length > 2) {
                    newPosition.push(oldPosition[2]);
                }
                if (position.numKeys > 0) {
                    position.setValueAtTime(comp.time, newPosition);
                } else {
                    position.setValue(newPosition);
                }
                transformGroup.property("ADBE Anchor Point").setValue(newAnchor);
                changed++;
            }
        } finally {
            app.endUndoGroup();
        }
        return changed;
    }

    function centerSelectedLayers() {
        var comp = activeComp();
        var layers = selectedLayers();
        app.beginUndoGroup("AE Project Organizer: Center Layers");
        try {
            for (var i = 0; i < layers.length; i++) {
                var position = layers[i].property("ADBE Transform Group").property("ADBE Position");
                var value = position.value;
                var centered = [comp.width / 2, comp.height / 2];
                if (value.length > 2) {
                    centered.push(value[2]);
                }
                position.setValue(centered);
            }
        } finally {
            app.endUndoGroup();
        }
        return layers.length;
    }

    function fitSelectedLayers(mode) {
        var comp = activeComp();
        var layers = selectedLayers();
        app.beginUndoGroup("AE Project Organizer: Fit Layers");
        try {
            for (var i = 0; i < layers.length; i++) {
                var layer = layers[i];
                var rect = layer.sourceRectAtTime(comp.time, false);
                if (rect.width === 0 || rect.height === 0) {
                    continue;
                }
                var scaleX = comp.width / rect.width * 100;
                var scaleY = comp.height / rect.height * 100;
                var scale = mode === "width" ? scaleX : mode === "height" ? scaleY : Math.min(scaleX, scaleY);
                layer.property("ADBE Transform Group").property("ADBE Scale").setValue([scale, scale]);
            }
        } finally {
            app.endUndoGroup();
        }
        return layers.length;
    }

    function createLayer(kind) {
        var comp = activeComp();
        var previouslySelected = [];
        if (kind === "Null" && comp.selectedLayers) {
            for (var s = 0; s < comp.selectedLayers.length; s++) {
                previouslySelected.push(comp.selectedLayers[s]);
            }
        }
        var layer = null;
        app.beginUndoGroup("AE Project Organizer: Create " + kind);
        try {
            if (kind === "Null") {
                layer = comp.layers.addNull();
                layer.name = "Null";
            } else if (kind === "Shape") {
                layer = comp.layers.addShape();
                layer.name = "Shape";
                var contents = layer.property("ADBE Root Vectors Group");
                var group = contents.addProperty("ADBE Vector Group");
                group.name = "Rectangle";
                var vectors = group.property("ADBE Vectors Group");
                var rect = vectors.addProperty("ADBE Vector Shape - Rect");
                rect.property("ADBE Vector Rect Size").setValue([300, 300]);
                var fill = vectors.addProperty("ADBE Vector Graphic - Fill");
                fill.property("ADBE Vector Fill Color").setValue([0.55, 0.35, 0.95, 1]);
            } else if (kind === "Text") {
                layer = comp.layers.addText("Your Text");
                layer.name = "Text";
            } else if (kind === "Adjustment") {
                layer = comp.layers.addSolid([1, 1, 1], "Adjustment Layer", comp.width, comp.height, comp.pixelAspect, comp.duration);
                layer.adjustmentLayer = true;
            } else if (kind === "Solid") {
                layer = comp.layers.addSolid([0.2, 0.2, 0.2], "Solid", comp.width, comp.height, comp.pixelAspect, comp.duration);
            } else if (kind === "Camera") {
                layer = comp.layers.addCamera("Camera", [comp.width / 2, comp.height / 2]);
            } else if (kind === "Light") {
                layer = comp.layers.addLight("Light", [comp.width / 2, comp.height / 2]);
            }
            if (layer) {
                layer.startTime = comp.time;
                layer.moveToBeginning();
                if (kind === "Null" && previouslySelected.length > 0) {
                    for (var p = 0; p < previouslySelected.length; p++) {
                        if (previouslySelected[p] !== layer) {
                            previouslySelected[p].setParentWithJump(layer);
                        }
                    }
                }
            }
        } finally {
            app.endUndoGroup();
        }
        return layer ? layer.name + (kind === "Null" && previouslySelected.length ? " (parented " + previouslySelected.length + " layer(s))" : "") : kind;
    }

    function applyEffect(matchName, displayName) {
        var layers = selectedLayers();
        var applied = 0;
        app.beginUndoGroup("AE Project Organizer: Add " + displayName);
        try {
            for (var i = 0; i < layers.length; i++) {
                var effects = layers[i].property("ADBE Effect Parade");
                if (!effects) continue;
                var candidates = [matchName];
                if (displayName === "Glow") candidates = ["ADBE Glow", "ADBE Glo2", "Glow"];
                if (displayName === "Levels") candidates = ["ADBE Levels2", "ADBE Easy Levels2", "ADBE Levels", "Levels"];
                for (var c = 0; c < candidates.length; c++) {
                    try {
                        effects.addProperty(candidates[c]);
                        applied++;
                        break;
                    } catch (effectError) {}
                }
            }
        } finally {
            app.endUndoGroup();
        }
        if (applied === 0) {
            throw new Error(displayName + " could not be added to the selected layer(s).");
        }
        return applied;
    }

    function buildUI(thisObj) {
        var panel = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", "AE Project Organizer", undefined, { resizeable: true });
        panel.orientation = "column";
        panel.alignChildren = ["fill", "top"];
        panel.spacing = 7;
        panel.margins = 10;
        panel.preferredSize = [380, 640];
        try {
            panel.graphics.backgroundColor = panel.graphics.newBrush(panel.graphics.BrushType.SOLID_COLOR, [0.08, 0.08, 0.11, 1]);
        } catch (bgError) {}

        function colorText(control, rgb, size, bold) {
            try {
                control.graphics.foregroundColor = control.graphics.newPen(control.graphics.PenType.SOLID_COLOR, [rgb[0], rgb[1], rgb[2], 1], 1);
                if (size) control.graphics.font = ScriptUI.newFont("dialog", bold ? "BOLD" : "REGULAR", size);
            } catch (e) {}
            return control;
        }
        function darkGroup(parent, title) {
            var group = parent.add("group");
            group.orientation = "column";
            group.alignChildren = ["fill", "top"];
            group.spacing = 6;
            group.margins = 8;
            try { group.graphics.backgroundColor = group.graphics.newBrush(group.graphics.BrushType.SOLID_COLOR, [0.13, 0.13, 0.17, 1]); } catch (e) {}
            if (title) colorText(group.add("statictext", undefined, title), [0.75, 0.60, 1], 12, true);
            return group;
        }
        function addRow(parent) {
            var row = parent.add("group");
            row.orientation = "row";
            row.alignChildren = ["fill", "center"];
            row.spacing = 5;
            return row;
        }
        function addButton(parent, label, handler, tip) {
            var button = parent.add("button", undefined, label);
            button.alignment = ["fill", "center"];
            button.preferredSize = [70, 34];
            if (tip) button.helpTip = tip;
            button.onClick = handler;
            return button;
        }

        var header = panel.add("group");
        header.orientation = "column";
        header.alignChildren = ["fill", "top"];
        header.spacing = 0;
        colorText(header.add("statictext", undefined, "AE PROJECT ORGANIZER"), [0.78, 0.62, 1], 17, true);
        colorText(header.add("statictext", undefined, "Organize  •  Animate  •  Create        v" + VERSION), [0.62, 0.62, 0.70], 10, false);

        var nav = addRow(panel);
        var pages = {};
        var navButtons = {};
        var pageHost = panel.add("group");
        pageHost.orientation = "stack";
        pageHost.alignChildren = ["fill", "top"];
        pageHost.alignment = ["fill", "fill"];
        function showPage(name) {
            for (var key in pages) pages[key].visible = (key === name);
            pageHost.layout.layout(true);
            panel.layout.layout(true);
            panel.layout.resize();
        }
        var pageNames = ["Organizer", "Expressions", "Quick Tools"];
        for (var pageIndex = 0; pageIndex < pageNames.length; pageIndex++) {
            (function (name) {
                navButtons[name] = addButton(nav, name, function () { showPage(name); });
                navButtons[name].preferredSize = [110, 30];
            })(pageNames[pageIndex]);
        }

        // Organizer page
        var organizerPage = darkGroup(pageHost, "PROJECT ORGANIZER");
        pages["Organizer"] = organizerPage;
        var output = organizerPage.add("edittext", undefined, "Scan the project or organize root items into folders.", { multiline: true, readonly: true, scrollable: true });
        output.preferredSize = [340, 300];
        var orgRow = addRow(organizerPage);
        addButton(orgRow, "⌕  Scan", function () { output.text = scanProject(); });
        addButton(orgRow, "▦  Organize", function () { output.text = organizeProject(); });

        // Expressions page with live preview
        var exprPage = darkGroup(pageHost, "EXPRESSIONS");
        pages["Expressions"] = exprPage;
        var currentPreset = "Wiggle";
        var previewTime = 0;
        var previewPlaying = true;
        var preview = exprPage.add("group");
        preview.orientation = "stack";
        preview.preferredSize = [340, 132];
        preview.alignment = ["fill", "top"];
        try { preview.graphics.backgroundColor = preview.graphics.newBrush(preview.graphics.BrushType.SOLID_COLOR, [0.05, 0.05, 0.08, 1]); } catch (previewBgError) {}
        var previewSquare = preview.add("button", undefined, "■");
        previewSquare.preferredSize = [34, 34];
        previewSquare.bounds = [153, 49, 187, 83];
        previewSquare.enabled = false;
        var previewCenter = preview.add("statictext", undefined, "+");
        previewCenter.bounds = [166, 56, 174, 72];
        colorText(previewCenter, [0.45, 0.45, 0.55], 14, true);
        function previewPoint(width, height) {
            var amount = amountSlider.value;
            var frequency = frequencySlider.value;
            var t = previewTime * Math.max(0.1, frequency);
            var cx = width / 2, cy = height / 2;
            var a = Math.min(52, amount * 0.55);
            var x = cx, y = cy, scale = 1, opacity = 1, angle = 0;
            if (currentPreset === "Wiggle") { x += Math.sin(t * 6.28) * a; y += Math.cos(t * 5.1) * a * 0.65; }
            else if (currentPreset === "Bounce") { y -= Math.abs(Math.sin(t * 3.14)) * a * 1.5; }
            else if (currentPreset === "Squash and Stretch") { scale = 1 + Math.sin(t * 6.28) * Math.min(0.45, amount / 220); }
            else if (currentPreset === "Flicker") { opacity = 0.25 + Math.abs(Math.sin(t * 12)) * 0.75; }
            else if (currentPreset === "Stop Motion") { x += Math.floor(Math.sin(t * 3.14) * 4) * a / 4; }
            else if (currentPreset === "Orbit") { x += Math.cos(t * 6.28) * a * 1.5; y += Math.sin(t * 6.28) * a * 0.75; }
            else if (currentPreset === "Pendulum") { angle = Math.sin(t * 6.28) * Math.min(55, amount); x += Math.sin(angle * Math.PI / 180) * 58; y += Math.cos(angle * Math.PI / 180) * 34 - 20; }
            else if (currentPreset === "Float") { y += Math.sin(t * 6.28) * a; }
            else if (currentPreset === "Spin") { angle = (t * Math.max(20, amount * 3)) % 360; }
            else if (currentPreset === "Loop Cycle") { x += ((t % 1) - 0.5) * a * 2.4; }
            else if (currentPreset === "Loop Ping-Pong") { x += Math.sin(t * 6.28) * a * 1.5; }
            return { x: x, y: y, scale: scale, opacity: opacity, angle: angle };
        }
        function drawPreview() {
            var point = previewPoint(340, 132);
            var size = Math.max(18, Math.min(54, 34 * point.scale));
            previewSquare.bounds = [point.x - size / 2, point.y - size / 2, point.x + size / 2, point.y + size / 2];
            previewSquare.text = point.opacity < 0.45 ? "□" : "■";
        }
        var presetLabel = colorText(exprPage.add("statictext", undefined, "Preset: Wiggle"), [0.92, 0.92, 0.96], 12, true);
        var amountRow = addRow(exprPage);
        colorText(amountRow.add("statictext", undefined, "Amount"), [0.85, 0.85, 0.9], 11, false);
        var amountSlider = amountRow.add("slider", undefined, 30, 0, 200);
        amountSlider.alignment = ["fill", "center"];
        var amountValue = colorText(amountRow.add("statictext", undefined, "30"), [0.78, 0.62, 1], 11, true);
        amountValue.preferredSize = [34, 18];
        var freqRow = addRow(exprPage);
        colorText(freqRow.add("statictext", undefined, "Frequency"), [0.85, 0.85, 0.9], 11, false);
        var frequencySlider = freqRow.add("slider", undefined, 2, 0.1, 10);
        frequencySlider.alignment = ["fill", "center"];
        var freqValue = colorText(freqRow.add("statictext", undefined, "2.0"), [0.78, 0.62, 1], 11, true);
        freqValue.preferredSize = [34, 18];
        function refreshPreview() {
            amountValue.text = String(Math.round(amountSlider.value));
            freqValue.text = frequencySlider.value.toFixed(1);
            presetLabel.text = "Preset: " + currentPreset;
            drawPreview();
        }
        amountSlider.onChanging = refreshPreview;
        frequencySlider.onChanging = refreshPreview;
        $.global.__aeOrganizerPreviewTick = function () {
            if (previewPlaying) {
                previewTime += 0.045;
                try { drawPreview(); } catch (e) { previewPlaying = false; return; }
                app.scheduleTask("$.global.__aeOrganizerPreviewTick()", 45, false);
            }
        };
        app.scheduleTask("$.global.__aeOrganizerPreviewTick()", 100, false);

        var presets = [
            ["≋", "Wiggle"], ["↟", "Bounce"], ["⬌", "Squash and Stretch"], ["✦", "Flicker"],
            ["▦", "Stop Motion"], ["◎", "Orbit"], ["◠", "Pendulum"], ["~", "Float"],
            ["↻", "Spin"], ["⟲", "Loop Cycle"], ["⇄", "Loop Ping-Pong"]
        ];
        var grid = darkGroup(exprPage, "");
        for (var i = 0; i < presets.length; i += 4) {
            var row = addRow(grid);
            for (var j = i; j < Math.min(i + 4, presets.length); j++) {
                (function (icon, name) {
                    var b = addButton(row, icon + "\n" + name, function () { currentPreset = name; refreshPreview(); }, name);
                    b.preferredSize = [78, 52];
                })(presets[j][0], presets[j][1]);
            }
        }
        var exprOutput = exprPage.add("edittext", undefined, "Pick a preset, tune the sliders, select a layer/property, then Apply.", { multiline: true, readonly: true });
        exprOutput.preferredSize = [340, 42];
        var exprRow = addRow(exprPage);
        addButton(exprRow, "▶  Apply", function () {
            try { exprOutput.text = "Applied " + currentPreset + " to " + applyExpression(currentPreset, amountSlider.value, frequencySlider.value) + " propert" + "y/ies."; }
            catch (e) { exprOutput.text = e.toString(); }
        });
        addButton(exprRow, "✕  Remove", function () {
            try { exprOutput.text = "Removed expressions from " + removeExpressions() + " propert" + "y/ies."; }
            catch (e) { exprOutput.text = e.toString(); }
        });
        addButton(exprRow, "⏯ Preview", function () {
            previewPlaying = !previewPlaying;
            if (previewPlaying) app.scheduleTask("$.global.__aeOrganizerPreviewTick()", 45, false);
        });

        // Quick Tools page
        var quickPage = darkGroup(pageHost, "QUICK TOOLS");
        pages["Quick Tools"] = quickPage;
        var quickOutput = quickPage.add("edittext", undefined, "Select a layer, then use a quick tool.", { multiline: true, readonly: true });
        quickOutput.preferredSize = [340, 44];
        function quick(handler) {
            return function () {
                try { quickOutput.text = handler(); } catch (e) { quickOutput.text = e.toString(); }
            };
        }
        function buttonGrid(parent, items, columns) {
            for (var i = 0; i < items.length; i += columns) {
                var row = addRow(parent);
                for (var j = i; j < Math.min(i + columns, items.length); j++) {
                    (function (item) {
                        var b = addButton(row, item[0], quick(item[1]), item[0]);
                        b.preferredSize = [78, 38];
                    })(items[j]);
                }
            }
        }
        var anchorGroup = darkGroup(quickPage, "ANCHOR POINT");
        var anchorValues = [[0,0],[0.5,0],[1,0],[0,0.5],[0.5,0.5],[1,0.5],[0,1],[0.5,1],[1,1]];
        for (var r = 0; r < 3; r++) {
            var anchorRow = addRow(anchorGroup);
            for (var c = 0; c < 3; c++) {
                (function (index) {
                    var label = index === 4 ? "◎" : "●";
                    var b = addButton(anchorRow, label, quick(function () {
                        return "Anchor point updated on " + setAnchorPoint(anchorValues[index][0], anchorValues[index][1]) + " layer(s).";
                    }));
                    b.preferredSize = [52, 34];
                })(r * 3 + c);
            }
        }
        var createGroup = darkGroup(quickPage, "CREATE LAYER");
        buttonGrid(createGroup, [
            ["◯ Null", function () { return "Created " + createLayer("Null") + "."; }],
            ["▢ Shape", function () { return "Created " + createLayer("Shape") + "."; }],
            ["T Text", function () { return "Created " + createLayer("Text") + "."; }],
            ["◐ Adjust", function () { return "Created " + createLayer("Adjustment") + "."; }],
            ["■ Solid", function () { return "Created " + createLayer("Solid") + "."; }],
            ["▣ Camera", function () { return "Created " + createLayer("Camera") + "."; }],
            ["☀ Light", function () { return "Created " + createLayer("Light") + "."; }]
        ], 4);
        var transformGroup = darkGroup(quickPage, "TRANSFORM");
        buttonGrid(transformGroup, [
            ["⊕ Center", function () { return "Centered " + centerSelectedLayers() + " layer(s)."; }],
            ["⛶ Fit", function () { return "Fitted " + fitSelectedLayers("fit") + " layer(s)."; }],
            ["↔ Width", function () { return "Fitted width on " + fitSelectedLayers("width") + " layer(s)."; }],
            ["↕ Height", function () { return "Fitted height on " + fitSelectedLayers("height") + " layer(s)."; }]
        ], 4);
        var effectsGroup = darkGroup(quickPage, "COMMON EFFECTS");
        buttonGrid(effectsGroup, [
            ["Blur", function () { return "Added Gaussian Blur to " + applyEffect("ADBE Gaussian Blur 2", "Gaussian Blur") + " layer(s)."; }],
            ["Glow", function () { return "Added Glow to " + applyEffect("ADBE Glow", "Glow") + " layer(s)."; }],
            ["Shadow", function () { return "Added Drop Shadow to " + applyEffect("ADBE Drop Shadow", "Drop Shadow") + " layer(s)."; }],
            ["Fill", function () { return "Added Fill to " + applyEffect("ADBE Fill", "Fill") + " layer(s)."; }],
            ["Levels", function () { return "Added Levels to " + applyEffect("ADBE Levels2", "Levels") + " layer(s)."; }],
            ["Curves", function () { return "Added Curves to " + applyEffect("ADBE CurvesCustom", "Curves") + " layer(s)."; }],
            ["Hue/Sat", function () { return "Added Hue/Saturation to " + applyEffect("ADBE HUE SATURATION", "Hue/Saturation") + " layer(s)."; }],
            ["Transform", function () { return "Added Transform to " + applyEffect("ADBE Geometry2", "Transform") + " layer(s)."; }],
            ["Tint", function () { return "Added Tint to " + applyEffect("ADBE Tint", "Tint") + " layer(s)."; }]
        ], 3);

        showPage("Expressions");
        refreshPreview();
        panel.onResizing = panel.onResize = function () { this.layout.resize(); };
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
