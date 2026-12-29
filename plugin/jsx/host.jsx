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


    function expressionFor(name, amount, frequency, extra) {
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

    function applyExpression(name, amount, frequency, extra) {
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


    $.global.AEO_scan = function () { return scanProject(); };
    $.global.AEO_organize = function () { return organizeProject(); };
    $.global.AEO_applyExpression = function (name, amount, frequency, extra) {
        return "Applied " + name + " to " + applyExpression(name, Number(amount), Number(frequency), Number(extra)) + " property/ies.";
    };
    $.global.AEO_removeExpressions = function () {
        return "Removed expressions from " + removeExpressions() + " property/ies.";
    };
    $.global.AEO_anchor = function (h, v) {
        return "Anchor point updated on " + setAnchorPoint(Number(h), Number(v)) + " layer(s).";
    };
    $.global.AEO_createLayer = function (kind) { return "Created " + createLayer(kind) + "."; };
    $.global.AEO_center = function () { return "Centered " + centerSelectedLayers() + " layer(s)."; };
    $.global.AEO_fit = function (mode) { return "Fitted " + fitSelectedLayers(mode) + " layer(s)."; };
    $.global.AEO_effect = function (matchName, displayName) {
        return "Added " + displayName + " to " + applyEffect(matchName, displayName) + " layer(s).";
    };

    $.global.AEO_applyEasing = function (x1, y1, x2, y2) {
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem)) return "Open a composition first.";
        var props = comp.selectedProperties;
        var changed = 0;
        app.beginUndoGroup("AE Project Organizer: Apply Easing Curve");
        try {
            for (var i = 0; i < props.length; i++) {
                var prop = props[i];
                if (!prop.selectedKeys || prop.selectedKeys.length === 0) continue;
                for (var k = 0; k < prop.selectedKeys.length; k++) {
                    var keyIndex = prop.selectedKeys[k];
                    try { prop.setInterpolationTypeAtKey(keyIndex, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); } catch (e1) {}
                    var inInfluence = Math.max(0.1, Math.min(100, Number(x1) * 100));
                    var outInfluence = Math.max(0.1, Math.min(100, (1 - Number(x2)) * 100));
                    var dimensions = 1;
                    try { dimensions = prop.isSpatial ? 1 : (prop.value.length || 1); } catch (e2) {}
                    var inEase = [], outEase = [];
                    for (var d = 0; d < dimensions; d++) {
                        inEase.push(new KeyframeEase(0, inInfluence));
                        outEase.push(new KeyframeEase(0, outInfluence));
                    }
                    try {
                        prop.setTemporalEaseAtKey(keyIndex, inEase, outEase);
                        changed++;
                    } catch (e3) {}
                }
            }
        } finally { app.endUndoGroup(); }
        return changed ? "Applied easing curve to " + changed + " keyframe(s)." : "Select at least one keyframe first.";
    };

    function xExpression(name, v) {
        function n(i, d) { return v[i] === undefined ? d : Number(v[i]); }
        if (name === "Bounce") return "amp="+n(0,.04)+";freq="+n(1,1.8)+";decay="+n(2,3)+";time_max="+n(3,3)+";n=0;if(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}if(n==0){t=0}else{t=time-key(n).time}if(n>0&&t<time_max){vel=velocityAtTime(key(n).time-thisComp.frameDuration/10);easeFactor=easeOut(t,0,time_max,1,0);value+vel*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t)*easeFactor}else{value}";
        if (name === "Squash & Stretch") return "maxDev="+n(0,3)+";spd="+n(1,10)+";decay="+n(2,1)+";t=time-inPoint;x=scale[0]+maxDev*Math.sin(spd*t)/Math.exp(decay*t);y=scale[0]*scale[1]/x;[x,y]";
        if (name === "Loop X,Y") return "amplitude="+n(0,18)+";cycleDur="+n(1,2)+";phaseOffset="+n(2,0)+";easeInDur="+n(3,.4)+";microNoise="+n(4,0)+";offset="+n(5,20)+";base=value;t=(time/cycleDur+phaseOffset)%1;env=1;if(easeInDur>0){rampT=Math.min(time/easeInDur,1);env=rampT*rampT*(3-2*rampT);}wave=Math.sin(2*Math.PI*t);offsetVal=amplitude*env*wave;noise=(random()-0.5)*2*microNoise;"+(n(6,1)?"[base[0]+offset+offsetVal+noise,base[1]]":"[base[0],base[1]+offset+offsetVal+noise]");
        if (name === "Light Flicker") return "blinkPause="+n(2,.1)+";minO="+n(3,20)+";maxO="+n(4,100)+";restCount="+n(5,5)+";restDur="+n(6,.5)+";blinks="+n(1,3)+";cycleTime=blinkPause*blinks;fullCycleTime=cycleTime+(restCount>0?restDur:0);modT=time%fullCycleTime;if(restCount>0&&modT>cycleTime){minO}else{(modT%blinkPause)<(blinkPause/2)?maxO:minO}";
        if (name === "Bounce Physics") return "amp="+n(0,200)+";g="+n(1,980)+";bounce="+n(2,.6)+";t=time-inPoint;y=0;v=Math.sqrt(2*g*amp);while(t>0&&v>1){t0=v/g;if(t<2*t0){y=v*t-0.5*g*t*t;break;}t-=2*t0;v*=bounce;}value+[0,-y]";
        if (name === "Stop Motion") return "fps="+n(0,8)+";seg=1/fps;t=Math.floor(time/seg)*seg;valueAtTime(t)";
        if (name === "Pendulum Swing") return "ampDeg="+n(0,30)+";freq="+n(1,.5)+";stopTime="+n(2,5)+";length="+n(3,300)+";origin=value;t=Math.min(time,stopTime);ampNow=ampDeg*(1-t/stopTime);angle=Math.sin(t*freq*2*Math.PI)*ampNow*Math.PI/180;origin+[Math.sin(angle)*length,Math.cos(angle)*length]";
        if (name === "Orbit") return "r="+n(0,10)+";spd="+n(1,.5)+";value+[r*Math.cos(time*spd*2*Math.PI),r*Math.sin(time*spd*2*Math.PI)]";
        if (name === "Wiggle") return "wiggle("+n(0,1)+","+n(1,30)+")";
        if (name === "Loop") { var types=["cycle","pingpong","offset","continue"]; return "loopOut('"+types[Math.max(0,Math.min(3,Math.round(n(0,0))))]+"',"+Math.round(n(1,0))+")"; }
        if (name === "Gravity Drop") return "t=time-inPoint-"+n(1,2)+";if(t<0){value}else{dir=normalize(["+n(2,1)+","+n(3,1)+","+n(4,0)+"]);value+0.5*"+n(0,500)+"*t*t*dir}";
        if (name === "Time") return "time*"+n(0,100);
        if (name === "Center Lock") return "[thisComp.width/2+"+n(0,0)+",thisComp.height/2+"+n(1,0)+"]";
        if (name === "Lock Position") return n(0,1) ? "[value[0],valueAtTime(0)[1]]" : "[valueAtTime(0)[0],value[1]]";
        return "value";
    }
    $.global.AEO_applyXExpression = function (name, valuesJson) {
        var values = eval(valuesJson);
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem)) return "Open a composition first.";
        var props = comp.selectedProperties;
        if (!props || props.length === 0) {
            var layers = comp.selectedLayers;
            if (!layers || layers.length === 0) return "Select a layer or property first.";
            props = [];
            for (var i = 0; i < layers.length; i++) {
                var transform = layers[i].property("ADBE Transform Group");
                if (transform) {
                    var targetName = name === "Squash & Stretch" ? "ADBE Scale" : name === "Light Flicker" ? "ADBE Opacity" : "ADBE Position";
                    var target = transform.property(targetName);
                    if (target) props.push(target);
                }
            }
        }
        var changed = 0;
        app.beginUndoGroup("AE Project Organizer: Apply " + name);
        try {
            for (var p = 0; p < props.length; p++) {
                if (props[p].canSetExpression) {
                    props[p].expression = xExpression(name, values);
                    changed++;
                }
            }
        } finally { app.endUndoGroup(); }
        return "Applied " + name + " to " + changed + " property/ies.";
    };
