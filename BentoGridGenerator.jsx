// Bento Grid Generator for After Effects
// Creates a bento grid layout on a shape layer

(function BentoGridGenerator(thisObj) {
    // Build UI
    function buildUI(thisObj) {
        var win = (thisObj instanceof Panel) ? thisObj : new Window("palette", "Bento Grid Generator", undefined, {resizeable: true});
        
        win.alignChildren = ["fill", "top"];
        win.spacing = 10;
        win.margins = 16;
        
        // Rows
        var rowsGroup = win.add("group");
        rowsGroup.orientation = "row";
        rowsGroup.add("statictext", undefined, "Rows:");
        var rowsSlider = rowsGroup.add("slider", undefined, 3, 1, 10);
        rowsSlider.size = [150, 20];
        var rowsText = rowsGroup.add("edittext", undefined, "3");
        rowsText.size = [40, 20];
        
        // Columns
        var colsGroup = win.add("group");
        colsGroup.orientation = "row";
        colsGroup.add("statictext", undefined, "Columns:");
        var colsSlider = colsGroup.add("slider", undefined, 3, 1, 10);
        colsSlider.size = [150, 20];
        var colsText = colsGroup.add("edittext", undefined, "3");
        colsText.size = [40, 20];
        
        // Spacing
        var spacingGroup = win.add("group");
        spacingGroup.orientation = "row";
        spacingGroup.add("statictext", undefined, "Spacing:");
        var spacingSlider = spacingGroup.add("slider", undefined, 20, 0, 100);
        spacingSlider.size = [150, 20];
        var spacingText = spacingGroup.add("edittext", undefined, "20");
        spacingText.size = [40, 20];
        
        // Roundness
        var roundnessGroup = win.add("group");
        roundnessGroup.orientation = "row";
        roundnessGroup.add("statictext", undefined, "Roundness:");
        var roundnessSlider = roundnessGroup.add("slider", undefined, 20, 0, 100);
        roundnessSlider.size = [150, 20];
        var roundnessText = roundnessGroup.add("edittext", undefined, "20");
        roundnessText.size = [40, 20];
        
        // Random Seed
        var seedGroup = win.add("group");
        seedGroup.orientation = "row";
        seedGroup.add("statictext", undefined, "Seed:");
        var seedText = seedGroup.add("edittext", undefined, "1");
        seedText.size = [60, 20];
        var randomizeBtn = seedGroup.add("button", undefined, "Randomize");
        
        // Generate Button
        var generateBtn = win.add("button", undefined, "Generate Bento Grid", {name: "generate"});
        generateBtn.size = [200, 30];
        
        // Precomp Button
        var precompBtn = win.add("button", undefined, "Precomp Cells", {name: "precomp"});
        precompBtn.size = [200, 30];
        
        // Link sliders to text fields
        rowsSlider.onChanging = function() {
            rowsText.text = Math.round(this.value);
        };
        rowsText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 1 && val <= 10) {
                rowsSlider.value = val;
            }
        };
        
        colsSlider.onChanging = function() {
            colsText.text = Math.round(this.value);
        };
        colsText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 1 && val <= 10) {
                colsSlider.value = val;
            }
        };
        
        spacingSlider.onChanging = function() {
            spacingText.text = Math.round(this.value);
        };
        spacingText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 0 && val <= 100) {
                spacingSlider.value = val;
            }
        };
        
        roundnessSlider.onChanging = function() {
            roundnessText.text = Math.round(this.value);
        };
        roundnessText.onChange = function() {
            var val = parseInt(this.text);
            if (!isNaN(val) && val >= 0 && val <= 100) {
                roundnessSlider.value = val;
            }
        };
        
        // Randomize seed button
        randomizeBtn.onClick = function() {
            seedText.text = Math.floor(Math.random() * 10000);
            
            // Automatically regenerate with new seed
            var rows = parseInt(rowsText.text);
            var cols = parseInt(colsText.text);
            var spacing = parseInt(spacingText.text);
            var roundness = parseInt(roundnessText.text);
            var seed = parseInt(seedText.text);
            
            if (!isNaN(rows) && !isNaN(cols) && !isNaN(spacing) && !isNaN(roundness) && !isNaN(seed)) {
                generateBentoGrid(rows, cols, spacing, roundness, seed);
            }
        };
        
        // Generate button
        generateBtn.onClick = function() {
            var rows = parseInt(rowsText.text);
            var cols = parseInt(colsText.text);
            var spacing = parseInt(spacingText.text);
            var roundness = parseInt(roundnessText.text);
            var seed = parseInt(seedText.text);
            
            if (isNaN(rows) || isNaN(cols) || isNaN(spacing) || isNaN(roundness) || isNaN(seed)) {
                alert("Please enter valid numbers for all fields.");
          
        
        // Precomp button
        precompBtn.onClick = function() {
            var roundness = parseInt(roundnessText.text);
            if (isNaN(roundness)) {
                alert("Please enter a valid roundness value.");
                return;
            }
            precompCells(roundness);
        };      return;
            }
            
            generateBentoGrid(rows, cols, spacing, roundness, seed);
        };
        
        win.onResizing = win.onResize = function() {
            this.layout.resize();
        };
        
        if (win instanceof Window) {
            win.center();
            win.show();
        } else {
            win.layout.layout(true);
        }
        
        return win;
    }
    
    // Seeded random number generator
    function SeededRandom(seed) {
        this.seed = seed;
        this.next = function() {
            this.seed = (this.seed * 9301 + 49297) % 233280;
            return this.seed / 233280;
        };
    }
    
    // Generate the bento grid
    function generateBentoGrid(rows, cols, spacing, roundness, seed) {
        try {
            $.writeln("=== Starting Bento Grid Generation ===");
            $.writeln("Parameters - Rows: " + rows + ", Cols: " + cols + ", Spacing: " + spacing + ", Roundness: " + roundness + ", Seed: " + seed);
            
            var comp = app.project.activeItem;
            
            if (!comp || !(comp instanceof CompItem)) {
                alert("Please select a composition.");
                return;
            }
            
            $.writeln("Composition: " + comp.name + " (" + comp.width + "x" + comp.height + ")");
            
            app.beginUndoGroup("Generate Bento Grid");
            
            // Check if selected layer is a shape layer, if so reuse it
            var shapeLayer = null;
            var selectedLayers = comp.selectedLayers;
            
            if (selectedLayers.length > 0 && selectedLayers[0] instanceof ShapeLayer) {
                $.writeln("Reusing selected shape layer: " + selectedLayers[0].name);
                shapeLayer = selectedLayers[0];
                
                // Clear existing shapes
                var contents = shapeLayer.property("ADBE Root Vectors Group");
                if (contents) {
                    while (contents.numProperties > 0) {
                        contents.property(1).remove();
                    }
                    $.writeln("Cleared existing shapes from layer");
                }
            } else {
                // Create new shape layer
                $.writeln("Creating new shape layer...");
                shapeLayer = comp.layers.addShape();
                if (!shapeLayer) {
                    throw new Error("Failed to create shape layer");
                }
                shapeLayer.name = "Bento Grid";
            }
            
            $.writeln("Using shape layer: " + shapeLayer.name);
            
            // Get comp dimensions
            var compWidth = comp.width;
            var compHeight = comp.height;
            
            // Center the anchor point and position
            $.writeln("Setting anchor point and position...");
            var transformGroup = shapeLayer.property("ADBE Transform Group");
            if (!transformGroup) {
                throw new Error("Could not find Transform Group");
            }
            
            var anchorProp = transformGroup.property("ADBE Anchor Point");
            var posProp = transformGroup.property("ADBE Position");
            
            if (!anchorProp) {
                throw new Error("Could not find Anchor Point property");
            }
            if (!posProp) {
                throw new Error("Could not find Position property");
            }
            
            anchorProp.setValue([compWidth/2, compHeight/2, 0]);
            posProp.setValue([compWidth/2, compHeight/2, 0]);
            $.writeln("Anchor and position set successfully");
            
            // Calculate cell dimensions
            var cellWidth = (compWidth - spacing * (cols + 1)) / cols;
            var cellHeight = (compHeight - spacing * (rows + 1)) / rows;
            $.writeln("Cell dimensions - Width: " + cellWidth + ", Height: " + cellHeight);
            
            // Create grid matrix to track occupied cells
            $.writeln("Creating grid matrix...");
            var grid = [];
            for (var i = 0; i < rows; i++) {
                grid[i] = [];
                for (var j = 0; j < cols; j++) {
                    grid[i][j] = false;
                }
            }
            
            var rng = new SeededRandom(seed);
            var cells = [];
            $.writeln("Grid matrix created, starting cell generation...");
            
            // Generate bento cells with random sizes
            for (var i = 0; i < rows; i++) {
                for (var j = 0; j < cols; j++) {
                    if (grid[i][j]) continue; // Skip if already occupied
                    
                    // Determine cell span (1x1, 2x1, 1x2, 2x2, etc.)
                    var maxRowSpan = 1;
                    var maxColSpan = 1;
                    
                    // Check how much we can expand
                    for (var r = i; r < rows && r < i + 3; r++) {
                        if (grid[r][j]) break;
                        maxRowSpan = r - i + 1;
                    }
                    
                    for (var c = j; c < cols && c < j + 3; c++) {
                        if (grid[i][c]) break;
                        maxColSpan = c - j + 1;
                    }
                    
                    // Randomly decide span based on seed
                    var rand = rng.next();
                    var rowSpan = 1;
                    var colSpan = 1;
                    
                    if (rand > 0.7 && maxRowSpan >= 2 && maxColSpan >= 2) {
                        // Large cell (2x2 or bigger)
                        rowSpan = Math.min(2, maxRowSpan);
                        colSpan = Math.min(2, maxColSpan);
                    } else if (rand > 0.5 && maxColSpan >= 2) {
                        // Wide cell
                        colSpan = Math.min(2, maxColSpan);
                    } else if (rand > 0.3 && maxRowSpan >= 2) {
                        // Tall cell
                        rowSpan = Math.min(2, maxRowSpan);
                    }
                    
                    // Verify the span is valid
                    var validSpan = true;
                    for (var r = i; r < i + rowSpan && r < rows; r++) {
                        for (var c = j; c < j + colSpan && c < cols; c++) {
                            if (grid[r][c]) {
                                validSpan = false;
                                break;
                            }
                        }
                        if (!validSpan) break;
                    }
                    
                    if (!validSpan) {
                        rowSpan = 1;
                        colSpan = 1;
                    }
                    
                    // Mark cells as occupied
                    for (var r = i; r < i + rowSpan; r++) {
                        for (var c = j; c < j + colSpan; c++) {
                            grid[r][c] = true;
                        }
                    }
                    
                    // Calculate cell position and size
                    var x = spacing + j * (cellWidth + spacing);
                    var y = spacing + i * (cellHeight + spacing);
                    var w = colSpan * cellWidth + (colSpan - 1) * spacing;
                    var h = rowSpan * cellHeight + (rowSpan - 1) * spacing;
                    
                    cells.push({x: x, y: y, width: w, height: h});
                }
            }
            
            // Add rectangles to shape layer
            $.writeln("Adding " + cells.length + " rectangles to shape layer...");
            var contents = shapeLayer.property("ADBE Root Vectors Group");
            
            if (!contents) {
                throw new Error("Could not find Root Vectors Group property");
            }
            
            for (var k = 0; k < cells.length; k++) {
                try {
                    var cell = cells[k];
                    $.writeln("Creating cell " + (k + 1) + "/" + cells.length);
                    
                    // Add rectangle group
                    var rectGroup = contents.addProperty("ADBE Vector Group");
                    if (!rectGroup) {
                        throw new Error("Failed to create vector group for cell " + (k + 1));
                    }
                    rectGroup.name = "Cell " + (k + 1);
                    
                    // Add rectangle path
                    var vectorsGroup = rectGroup.property("ADBE Vectors Group");
                    if (!vectorsGroup) {
                        throw new Error("Could not find Vectors Group in cell " + (k + 1));
                    }
                    
                    var rectPath = vectorsGroup.addProperty("ADBE Vector Shape - Rect");
                    if (!rectPath) {
                        throw new Error("Failed to create rectangle path for cell " + (k + 1));
                    }
                    
                    var sizeProperty = rectPath.property("ADBE Vector Rect Size");
                    var posProperty = rectPath.property("ADBE Vector Rect Position");
                    var roundProperty = rectPath.property("ADBE Vector Rect Roundness");
                    
                    if (!sizeProperty || !posProperty || !roundProperty) {
                        throw new Error("Could not find rectangle properties for cell " + (k + 1));
                    }
                    
                    sizeProperty.setValue([cell.width, cell.height]);
                    posProperty.setValue([cell.x + cell.width/2, cell.y + cell.height/2]);
                    roundProperty.setValue(roundness);
                    
                    // Add fill
                    var fill = vectorsGroup.addProperty("ADBE Vector Graphic - Fill");
                    if (!fill) {
                        throw new Error("Failed to create fill for cell " + (k + 1));
                    }
                    
                    var fillColorProperty = fill.property("ADBE Vector Fill Color");
                    if (!fillColorProperty) {
                        throw new Error("Could not find fill color property for cell " + (k + 1));
                    }
                    
                    // Random color based on seed
                    var colorRng = new SeededRandom(seed + k);
                    fillColorProperty.setValue([colorRng.next(), colorRng.next(), colorRng.next(), 1]);
                    
                } catch (cellError) {
                    $.writeln("ERROR in cell " + (k + 1) + ": " + cellError.toString());
                    throw cellError;
                }
            }
            
            $.writeln("=== Bento Grid Generation Complete ===");
            app.endUndoGroup();
            
        } catch (e) {
            var errorMsg = "Error generating bento grid:\n\n" + e.toString();
            if (e.line) {
                errorMsg += "\nLine: " + e.line;
            }
            if (e.fileName) {
       Precomp cells function
    function precompCells(roundness) {
        try {
            $.writeln("=== Starting Precomp Process ===");
            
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
                alert("Selected layer has no shapes to precomp.");
                return;
            }
            
            app.beginUndoGroup("Precomp Bento Cells");
            
            $.writeln("Processing " + contents.numProperties + " cells...");
            
            var compWidth = comp.width;
            var compHeight = comp.height;
            var compDuration = comp.duration;
            var compFrameRate = comp.frameRate;
            
            // Get the bento layer's transform properties
            var bentoTransform = bentoLayer.property("ADBE Transform Group");
            var bentoPos = bentoTransform.property("ADBE Position").value;
            var bentoAnchor = bentoTransform.property("ADBE Anchor Point").value;
            
            var precompLayers = [];
            
            // Create individual shape layers for each cell
            for (var i = 1; i <= contents.numProperties; i++) {
                var cellGroup = contents.property(i);
                var cellName = cellGroup.name;
                
                $.writeln("Processing " + cellName + "...");
                
                // Create a new shape layer for this cell
                var newShapeLayer = comp.layers.addShape();
                newShapeLayer.name = cellName;
                
                // Copy the cell group to the new layer
                var newContents = newShapeLayer.property("ADBE Root Vectors Group");
                
                // Duplicate the group structure
                cellGroup.moveTo(newContents);
                
                // Move it back to original layer (since moveTo actually moves it)
                newContents.property(1).moveTo(contents);
                
                // Now actually copy it properly - duplicate the original cell
                var tempGroup = cellGroup.duplicate();
                tempGroup.moveTo(newContents);
                
                // Set the new layer's position to match the bento layer
                var newTransform = newShapeLayer.property("ADBE Transform Group");
                newTransform.property("ADBE Position").setValue(bentoPos);
                newTransform.property("ADBE Anchor Point").setValue(bentoAnchor);
                
                precompLayers.push(newShapeLayer);
            }
            
            // Hide the original bento layer
            bentoLayer.enabled = false;
            
            // Create precomps for each shape layer
            $.writeln("Creating precomps...");
            var precomps = [];
            
            for (var j = 0; j < precompLayers.length; j++) {
                var layer = precompLayers[j];
                
                // Select only this layer
                for (var k = 0; k < comp.selectedLayers.length; k++) {
                    comp.selectedLayers[k].selected = false;
                }
                layer.selected = true;
                
                // Precomp the layer
                var precomp = comp.layers.precompose([layer.index], layer.name + " Comp", false);
                precomps.push(precomp);
                
                $.writeln("Created precomp: " + precomp.name);
            }
            
            // Create null controller
            $.writeln("Creating null controller...");
            var nullLayer = comp.layers.addNull();
            nullLayer.name = "Bento Controller";
            nullLayer.property("ADBE Transform Group").property("ADBE Position").setValue([compWidth/2, compHeight/2]);
            
            // Add slider control for roundness
            var sliderEffect = nullLayer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
            sliderEffect.name = "Roundness";
            var slider = sliderEffect.property("ADBE Slider Control-0001");
            slider.setValue(roundness);
            
            $.writeln("Linking roundness to controller...");
            
            // Link roundness in each precomp to the slider
            for (var m = 0; m < precomps.length; m++) {
                var precomp = precomps[m];
                var precompLayer = precomp.layer(1);
                
                if (precompLayer instanceof ShapeLayer) {
                    var precompContents = precompLayer.property("ADBE Root Vectors Group");
                    
                    // Find the rectangle path in the precomp
                    for (var n = 1; n <= precompContents.numProperties; n++) {
                        var group = precompContents.property(n);
                        var vectors = group.property("ADBE Vectors Group");
                        
                        if (vectors) {
                            for (var p = 1; p <= vectors.numProperties; p++) {
                                var prop = vectors.property(p);
                                
                                if (prop.matchName === "ADBE Vector Shape - Rect") {
                                    var roundProp = prop.property("ADBE Vector Rect Roundness");
                                    
                                    if (roundProp && roundProp.canSetExpression) {
                                        // Create expression linking to the null in parent comp
                                        var expr = 'comp("' + comp.name + '").layer("Bento Controller").effect("Roundness")("Slider")';
                                        roundProp.expression = expr;
                                        $.writeln("Linked roundness for " + precomp.name);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            
            $.writeln("=== Precomp Process Complete ===");
            app.endUndoGroup();
            
        } catch (e) {
            var errorMsg = "Error precomping cells:\n\n" + e.toString();
            if (e.line) {
                errorMsg += "\nLine: " + e.line;
            }
            $.writeln("=== ERROR ===");
            $.writeln(errorMsg);
            $.writeln("Stack: " + (e.stack || "No stack trace available"));
            alert(errorMsg);
            app.endUndoGroup();
        }
    }
    
    //          errorMsg += "\nFile: " + e.fileName;
            }
            $.writeln("=== ERROR ===");
            $.writeln(errorMsg);
            $.writeln("Stack: " + (e.stack || "No stack trace available"));
            alert(errorMsg + "\n\nCheck the Info panel (Window > Info) for details.");
            app.endUndoGroup();
        }
    }
    
    // Run
    buildUI(thisObj);
    
})(this);
