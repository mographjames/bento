// Bento Grid Generator for After Effects
// Creates a bento grid layout on a shape layer

(function BentoGridGenerator(thisObj) {
    
    function buildUI(thisObj) {
        var win = (thisObj instanceof Panel) ? thisObj : new Window("palette", "Bento Grid Generator", undefined, {resizeable: true});
        
        win.alignChildren = ["fill", "top"];
        win.spacing = 10;
        win.margins = 16;
        
        var rowsGroup = win.add("group");
        rowsGroup.orientation = "row";
        rowsGroup.add("statictext", undefined, "Rows:");
        var rowsSlider = rowsGroup.add("slider", undefined, 3, 1, 10);
        rowsSlider.size = [150, 20];
        var rowsText = rowsGroup.add("edittext", undefined, "3");
        rowsText.size = [40, 20];
        
        var colsGroup = win.add("group");
        colsGroup.orientation = "row";
        colsGroup.add("statictext", undefined, "Columns:");
        var colsSlider = colsGroup.add("slider", undefined, 3, 1, 10);
        colsSlider.size = [150, 20];
        var colsText = colsGroup.add("edittext", undefined, "3");
        colsText.size = [40, 20];
        
        var spacingGroup = win.add("group");
        spacingGroup.orientation = "row";
        spacingGroup.add("statictext", undefined, "Spacing:");
        var spacingSlider = spacingGroup.add("slider", undefined, 20, 0, 100);
        spacingSlider.size = [150, 20];
        var spacingText = spacingGroup.add("edittext", undefined, "20");
        spacingText.size = [40, 20];
        
        var roundnessGroup = win.add("group");
        roundnessGroup.orientation = "row";
        roundnessGroup.add("statictext", undefined, "Roundness:");
        var roundnessSlider = roundnessGroup.add("slider", undefined, 20, 0, 100);
        roundnessSlider.size = [150, 20];
        var roundnessText = roundnessGroup.add("edittext", undefined, "20");
        roundnessText.size = [40, 20];
        
        var seedGroup = win.add("group");
        seedGroup.orientation = "row";
        seedGroup.add("statictext", undefined, "Seed:");
        var seedText = seedGroup.add("edittext", undefined, "1");
        seedText.size = [60, 20];
        var randomizeBtn = seedGroup.add("button", undefined, "Randomize");
        
        var useItemsCheckbox = win.add("checkbox", undefined, "Use Selected Project Items");
        useItemsCheckbox.value = false;
        
        var generateBtn = win.add("button", undefined, "Generate Bento Grid");
        generateBtn.size = [200, 30];
        
        var precompBtn = win.add("button", undefined, "Precomp Cells");
        precompBtn.size = [200, 30];
        
        rowsSlider.onChanging = function() { rowsText.text = Math.round(this.value); };
        rowsText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 1 && val <= 10) rowsSlider.value = val;
        };
        
        colsSlider.onChanging = function() { colsText.text = Math.round(this.value); };
        colsText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 1 && val <= 10) colsSlider.value = val;
        };
        
        spacingSlider.onChanging = function() { spacingText.text = Math.round(this.value); };
        spacingText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 0 && val <= 100) spacingSlider.value = val;
        };
        
        roundnessSlider.onChanging = function() { roundnessText.text = Math.round(this.value); };
        roundnessText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 0 && val <= 100) roundnessSlider.value = val;
        };
        
        randomizeBtn.onClick = function() {
            seedText.text = Math.floor(Math.random() * 10000);
            var rows = parseInt(rowsText.text);
            var cols = parseInt(colsText.text);
            var spacing = parseInt(spacingText.text);
            var roundness = parseInt(roundnessText.text);
            var seed = parseInt(seedText.text);
            var useItems = useItemsCheckbox.value;
            if (!isNaN(rows) && !isNaN(cols) && !isNaN(spacing) && !isNaN(roundness) && !isNaN(seed)) {
                generateBentoGrid(rows, cols, spacing, roundness, seed, useItems);
            }
        };
        
        generateBtn.onClick = function() {
            var rows = parseInt(rowsText.text);
            var cols = parseInt(colsText.text);
            var spacing = parseInt(spacingText.text);
            var roundness = parseInt(roundnessText.text);
            var seed = parseInt(seedText.text);
            var useItems = useItemsCheckbox.value;
            if (isNaN(rows) || isNaN(cols) || isNaN(spacing) || isNaN(roundness) || isNaN(seed)) {
                alert("Please enter valid numbers.");
                return;
            }
            generateBentoGrid(rows, cols, spacing, roundness, seed, useItems);
        };
        
        precompBtn.onClick = function() {
            var roundness = parseInt(roundnessText.text);
            if (isNaN(roundness)) {
                alert("Please enter a valid roundness value.");
                return;
            }
            precompCells(roundness);
        };
        
        win.onResizing = win.onResize = function() { this.layout.resize(); };
        if (win instanceof Window) {
            win.center();
            win.show();
        } else {
            win.layout.layout(true);
        }
        return win;
    }
    
    function SeededRandom(seed) {
        this.seed = seed;
        this.next = function() {
            this.seed = (this.seed * 9301 + 49297) % 233280;
            return this.seed / 233280;
        };
    }
    
    function generateBentoGrid(rows, cols, spacing, roundness, seed, useSelectedItems) {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            alert("Please select a composition.");
            return;
        }
        
        app.beginUndoGroup("Generate Bento Grid");
        
        try {
            var selectedItems = [];
            if (useSelectedItems) {
                selectedItems = app.project.selection;
                if (selectedItems.length === 0) {
                    alert("Please select items in the Project panel.");
                    app.endUndoGroup();
                    return;
                }
                var usableItems = [];
                for (var s = 0; s < selectedItems.length; s++) {
                    if (selectedItems[s] instanceof FootageItem || selectedItems[s] instanceof CompItem) {
                        usableItems.push(selectedItems[s]);
                    }
                }
                if (usableItems.length === 0) {
                    alert("No usable footage or comps selected.");
                    app.endUndoGroup();
                    return;
                }
                selectedItems = usableItems;
            }
            
            var shapeLayer = null;
            var selectedLayers = comp.selectedLayers;
            if (selectedLayers.length > 0 && selectedLayers[0] instanceof ShapeLayer) {
                shapeLayer = selectedLayers[0];
                var contents = shapeLayer.property("ADBE Root Vectors Group");
                if (contents) {
                    while (contents.numProperties > 0) contents.property(1).remove();
                }
            } else {
                shapeLayer = comp.layers.addShape();
                shapeLayer.name = "Bento Grid";
            }
            
            var compWidth = comp.width;
            var compHeight = comp.height;
            var transformGroup = shapeLayer.property("ADBE Transform Group");
            transformGroup.property("ADBE Anchor Point").setValue([compWidth/2, compHeight/2, 0]);
            transformGroup.property("ADBE Position").setValue([compWidth/2, compHeight/2, 0]);
            
            var cellWidth = (compWidth - spacing * (cols + 1)) / cols;
            var cellHeight = (compHeight - spacing * (rows + 1)) / rows;
            
            var grid = [];
            for (var i = 0; i < rows; i++) {
                grid[i] = [];
                for (var j = 0; j < cols; j++) grid[i][j] = false;
            }
            
            var rng = new SeededRandom(seed);
            var cells = [];
            
            for (var i = 0; i < rows; i++) {
                for (var j = 0; j < cols; j++) {
                    if (grid[i][j]) continue;
                    
                    var maxRowSpan = 1, maxColSpan = 1;
                    for (var r = i; r < rows && r < i + 3; r++) {
                        if (grid[r][j]) break;
                        maxRowSpan = r - i + 1;
                    }
                    for (var c = j; c < cols && c < j + 3; c++) {
                        if (grid[i][c]) break;
                        maxColSpan = c - j + 1;
                    }
                    
                    var rand = rng.next();
                    var rowSpan = 1, colSpan = 1;
                    if (rand > 0.7 && maxRowSpan >= 2 && maxColSpan >= 2) {
                        rowSpan = Math.min(2, maxRowSpan);
                        colSpan = Math.min(2, maxColSpan);
                    } else if (rand > 0.5 && maxColSpan >= 2) {
                        colSpan = Math.min(2, maxColSpan);
                    } else if (rand > 0.3 && maxRowSpan >= 2) {
                        rowSpan = Math.min(2, maxRowSpan);
                    }
                    
                    var validSpan = true;
                    for (var r = i; r < i + rowSpan && r < rows; r++) {
                        for (var c = j; c < j + colSpan && c < cols; c++) {
                            if (grid[r][c]) { validSpan = false; break; }
                        }
                        if (!validSpan) break;
                    }
                    if (!validSpan) { rowSpan = 1; colSpan = 1; }
                    
                    for (var r = i; r < i + rowSpan; r++) {
                        for (var c = j; c < j + colSpan; c++) grid[r][c] = true;
                    }
                    
                    var x = spacing + j * (cellWidth + spacing);
                    var y = spacing + i * (cellHeight + spacing);
                    var w = colSpan * cellWidth + (colSpan - 1) * spacing;
                    var h = rowSpan * cellHeight + (rowSpan - 1) * spacing;
                    cells.push({x: x, y: y, width: w, height: h});
                }
            }
            
            var contents = shapeLayer.property("ADBE Root Vectors Group");
            for (var k = 0; k < cells.length; k++) {
                var cell = cells[k];
                var rectGroup = contents.addProperty("ADBE Vector Group");
                rectGroup.name = "Cell " + (k + 1);
                var vectorsGroup = rectGroup.property("ADBE Vectors Group");
                var rectPath = vectorsGroup.addProperty("ADBE Vector Shape - Rect");
                rectPath.property("ADBE Vector Rect Size").setValue([cell.width, cell.height]);
                rectPath.property("ADBE Vector Rect Position").setValue([cell.x + cell.width/2, cell.y + cell.height/2]);
                rectPath.property("ADBE Vector Rect Roundness").setValue(roundness);
                var fill = vectorsGroup.addProperty("ADBE Vector Graphic - Fill");
                var colorRng = new SeededRandom(seed + k);
                fill.property("ADBE Vector Fill Color").setValue([colorRng.next(), colorRng.next(), colorRng.next(), 1]);
            }
            
            app.endUndoGroup();
            
            if (useSelectedItems && selectedItems.length > 0) {
                addItemsToCells(comp, shapeLayer, selectedItems, cells);
            }
            
        } catch (e) {
            alert("Error: " + e.toString());
            app.endUndoGroup();
        }
    }
    
    function addItemsToCells(comp, bentoLayer, selectedItems, cells) {
        app.beginUndoGroup("Add Items to Cells");
        
        try {
            var contents = bentoLayer.property("ADBE Root Vectors Group");
            if (!contents || contents.numProperties === 0) {
                alert("No cells found.");
                app.endUndoGroup();
                return;
            }
            
            var bentoTransform = bentoLayer.property("ADBE Transform Group");
            var bentoPos = bentoTransform.property("ADBE Position").value;
            var bentoAnchor = bentoTransform.property("ADBE Anchor Point").value;
            var numCells = contents.numProperties;
            var cellLayers = [];
            
            for (var i = 1; i <= numCells; i++) {
                var cellGroup = contents.property(i);
                var newLayer = comp.layers.addShape();
                newLayer.name = "Cell " + i;
                var newContents = newLayer.property("ADBE Root Vectors Group");
                var dup = cellGroup.duplicate();
                dup.moveTo(newContents.numProperties + 1);
                var newTrans = newLayer.property("ADBE Transform Group");
                newTrans.property("ADBE Position").setValue(bentoPos);
                newTrans.property("ADBE Anchor Point").setValue(bentoAnchor);
                cellLayers.push(newLayer);
            }
            
            bentoLayer.enabled = false;
            
            for (var j = 0; j < cellLayers.length; j++) {
                var layer = cellLayers[j];
                var item = selectedItems[j % selectedItems.length];
                for (var k = 0; k < comp.layers.length; k++) comp.layers[k + 1].selected = false;
                layer.selected = true;
                var precomp = comp.layers.precompose([layer.index], "Bento Cell " + (j + 1), false);
                var footageLayer = precomp.layers.add(item);
                footageLayer.moveToEnd();
                var cell = cells[j];
                if (cell && item.width && item.height) {
                    var scaleX = (cell.width / item.width) * 100;
                    var scaleY = (cell.height / item.height) * 100;
                    var scale = Math.max(scaleX, scaleY);
                    footageLayer.property("ADBE Transform Group").property("ADBE Scale").setValue([scale, scale]);
                    footageLayer.property("ADBE Transform Group").property("ADBE Position").setValue([cell.width/2, cell.height/2]);
                }
            }
            
            app.endUndoGroup();
            
        } catch (e) {
            alert("Error: " + e.toString());
            app.endUndoGroup();
        }
    }
    
    function precompCells(roundness) {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            alert("Please select a composition.");
            return;
        }
        
        var selectedLayers = comp.selectedLayers;
        if (selectedLayers.length === 0 || !(selectedLayers[0] instanceof ShapeLayer)) {
            alert("Please select the Bento Grid shape layer.");
            return;
        }
        
        var bentoLayer = selectedLayers[0];
        var contents = bentoLayer.property("ADBE Root Vectors Group");
        if (!contents || contents.numProperties === 0) {
            alert("No shapes to precomp.");
            return;
        }
        
        app.beginUndoGroup("Precomp Bento Cells");
        
        try {
            var compWidth = comp.width;
            var compHeight = comp.height;
            var bentoTransform = bentoLayer.property("ADBE Transform Group");
            var bentoPos = bentoTransform.property("ADBE Position").value;
            var bentoAnchor = bentoTransform.property("ADBE Anchor Point").value;
            var precompLayers = [];
            
            var numCells = contents.numProperties;
            
            for (var i = 0; i < numCells; i++) {
                var dupLayer = bentoLayer.duplicate();
                dupLayer.name = "Cell " + (i + 1);
                var dupContents = dupLayer.property("ADBE Root Vectors Group");
                
                for (var j = dupContents.numProperties; j >= 1; j--) {
                    if (j !== i + 1) {
                        dupContents.property(j).remove();
                    }
                }
                
                precompLayers.push(dupLayer);
            }
            
            bentoLayer.enabled = false;
            var precompItems = [];
            
            for (var j = 0; j < precompLayers.length; j++) {
                var layer = precompLayers[j];
                var layerPos = layer.property("ADBE Transform Group").property("ADBE Position").value;
                var layerAnchor = layer.property("ADBE Transform Group").property("ADBE Anchor Point").value;
                
                var cellContents = layer.property("ADBE Root Vectors Group").property(1);
                var cellVectors = cellContents.property("ADBE Vectors Group");
                var rectShape = cellVectors.property(1);
                var rectSize = rectShape.property("ADBE Vector Rect Size").value;
                var rectPos = rectShape.property("ADBE Vector Rect Position").value;
                
                var cellWidth = Math.ceil(rectSize[0]);
                var cellHeight = Math.ceil(rectSize[1]);
                
                var newPrecomp = app.project.items.addComp(layer.name + " Comp", cellWidth, cellHeight, comp.pixelAspect, comp.duration, comp.frameRate);
                
                layer.copyToComp(newPrecomp);
                var movedLayer = newPrecomp.layer(1);
                var movedTrans = movedLayer.property("ADBE Transform Group");
                movedTrans.property("ADBE Anchor Point").setValue([rectPos[0], rectPos[1], 0]);
                movedTrans.property("ADBE Position").setValue([cellWidth/2, cellHeight/2, 0]);
                movedLayer.blendingMode = BlendingMode.STENCIL_ALPHA;
                movedLayer.locked = true;
                
                layer.remove();
                
                var precompLayer = comp.layers.add(newPrecomp);
                precompLayer.name = newPrecomp.name;
                var precompTrans = precompLayer.property("ADBE Transform Group");
                var newPos = [
                    layerPos[0] - layerAnchor[0] + rectPos[0],
                    layerPos[1] - layerAnchor[1] + rectPos[1],
                    0
                ];
                precompTrans.property("ADBE Anchor Point").setValue([cellWidth/2, cellHeight/2, 0]);
                precompTrans.property("ADBE Position").setValue(newPos);
                
                precompItems.push({layer: movedLayer, comp: newPrecomp});
            }
            
            var nullLayer = comp.layers.addNull();
            nullLayer.name = "Bento Controller";
            nullLayer.property("ADBE Transform Group").property("ADBE Position").setValue([compWidth/2, compHeight/2]);
            var sliderEffect = nullLayer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
            sliderEffect.name = "Roundness";
            sliderEffect.property("ADBE Slider Control-0001").setValue(roundness);
            
            for (var m = 0; m < precompItems.length; m++) {
                var item = precompItems[m];
                var precompLayer = item.layer;
                if (precompLayer instanceof ShapeLayer) {
                    var precompContents = precompLayer.property("ADBE Root Vectors Group");
                    for (var n = 1; n <= precompContents.numProperties; n++) {
                        var group = precompContents.property(n);
                        var vectors = group.property("ADBE Vectors Group");
                        if (vectors) {
                            for (var p = 1; p <= vectors.numProperties; p++) {
                                var prop = vectors.property(p);
                                if (prop.matchName === "ADBE Vector Shape - Rect") {
                                    var roundProp = prop.property("ADBE Vector Rect Roundness");
                                    if (roundProp && roundProp.canSetExpression) {
                                        roundProp.expression = 'comp("' + comp.name + '").layer("Bento Controller").effect("Roundness")("Slider")';
                                    }
                                }
                            }
                        }
                    }
                }
            }
            
            app.endUndoGroup();
            
        } catch (e) {
            alert("Error: " + e.toString());
            app.endUndoGroup();
        }
    }
    
    buildUI(thisObj);
    
})(this);
