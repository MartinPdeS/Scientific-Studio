Scientific Studio
=================

Share scientific units, dimensional expressions and control behavior across browser applications. The Python distribution includes a standalone browser module.

Shared 3D viewport
------------------

Use ``ScientificViewport`` to arrange tools, scene, scale, playback and analysis.
``FieldControls`` exposes surface, slice, clip, isosurface and volume views.
Supply vector or displacement capabilities only for fields that support
them. The application owns the plot state and provides the renderer with
its mesh or sampled grid. For an existing browser canvas, use
``mountScientificViewport`` once and update ``mountFieldControls`` as the
active field changes. The canvas keeps its WebGL context across updates.

Plot settings
~~~~~~~~~~~~~

Open **Plot settings** beside the field views. Select a heading to
collapse or expand its controls.

* **Appearance** sets the palette, scale and manual color limits. The
  limits also follow the handles on the histogram.
* **Geometry** controls mesh edges and transparent solids. A MomentRT
  slice uses the intersections of the plane with the tetrahedra.
  Expand **Layers & objects** to change individual guides.
* **Visualization** controls the current representation. For a slice,
  enable **Linked section** to see a face-on view of the same plane.
  Move the plane below the viewport. For streamlines, choose line
  density and enable direction markers when vector data is available.
* **Annotations** controls the domain maximum, slice isolines and
  their labels. The maximum applies to the whole field.

Use the same ``FieldControls`` component in both hosts. Supply the available
field data and callbacks for changes. Options such as material sampling,
source regions and phase are shown only for applicable results.

Working in a 3D view
~~~~~~~~~~~~~~~~~~~~

Drag empty space to orbit, drag with the middle button to pan and scroll
to zoom toward the pointer. Press **F** to frame a selection. Hover over
the axes to reveal the orientation cube. Click a face for a standard
view or Shift-click it for the opposite direction. **Iso** resets the view.

In a slice or clip view, hold **Shift** and drag vertically to move the
plane. Hold **Alt** (Option on macOS) and drag to rotate it.

Shift-click **Iso** or press **Shift+V** for view options.

* **Previous view** and **Next view** use the left and right bracket
  keys. Camera history is separate from model undo.
* **Save view** stores the camera and plot settings for the current
  application and view type in this browser. Reusing a name replaces it.
* **Probe**, **Distance** and **Note** appear on canvases with a picker.
  Click once for a reading or note, twice for distance. Escape cancels
  the tool. These annotations are snapshots. MomentRT uses object centers
  for sample objects and the top face for volume and isosurface readings.
* **Present fullscreen** fills the screen. Escape returns to the editor.
* **Export PNG** and **Export SVG** capture the visible canvases. SVG
  embeds the rendered pixels and keeps annotation text editable.
  Recording ends when you press **Stop recording** or after one minute.

To integrate another editor, call ``bindView(stage, getAdapter)`` on mount
and use its return value for cleanup. The adapter supplies a stable owner
for history, a preset scope, and callbacks for framing, restoring and
capturing the scene. Register each interactive canvas with ``registerPicker``.
Pick points in physical units and project them back into canvas CSS pixels.

Editor controls
---------------

Use ``GeometryTools`` for a 3D selection. Pass the current tool, single
selection state, snapping settings and callbacks. The component orders
the tools and hides unavailable actions. Supply rotation help only for
objects that support rotation. Use ``MeshMetrics`` for the display mode
and ``MeshDensity`` for the presets. Omit the adaptive property if the
solver supports only fixed densities. ``AnalysisTabs`` opens one panel
at a time and sends an empty selection when it closes.

Browser integrations use ``mountGeometryTools``, ``mountMeshTools`` and
``mountAnalysisTabs``. Keep the hosts mounted between edits so keyboard
focus and scroll position survive updates.

Serve a local copy
------------------

.. code-block:: python

   from pathlib import Path
   from scientific_studio import browser_module

   Path("scientific-studio.js").write_bytes(browser_module())

Serve the file as JavaScript alongside your page. The browser needs no network access to a package registry.

Browser example
---------------

Bare numbers use the displayed unit. Invalid input returns NaN. Named length expressions use micrometres. The parser tracks powers of a single quantity and does not implement general dimensional analysis.

.. code-block:: javascript

   import { formatQuantity, parseQuantity, expressions } from "./scientific-studio.js";

   formatQuantity(0.000002, "W");                 // "2 µW"
   parseQuantity("500 nm + 1 µm", "µm", "µm");  // 1.5
   expressions("pitch = 500 nm").length("pitch / 2"); // 0.25 µm

Control behavior
----------------

Use ``choiceMode(count, selected, limit)`` with the number of enabled choices,
whether the current selection is valid and an optional button limit.
The default limit is two. A single selected choice is fixed text, while
a single unselected choice remains an actionable button. Zero choices
hide the control. Each host renders its own accessible HTML.

Both Studios use ``ThemeButton`` to keep the theme consistent across workspaces.
On localhost and 127.0.0.1 a preference cookie shares the theme across ports
on the same host. Other deployments store it per origin.

For independent applications use ``readLightTheme(key)`` and ``saveTheme(key, light)`` with an application
specific storage key. When storage is blocked, the host can still apply
the requested theme in memory.

The standalone ES module exposes the same functions as the TypeScript entry.
OptiFEM Studio uses the typed entry. MomentRT Studio loads a classic script
that exposes the functions on ``ScientificStudio``.


Workspace controls
------------------

Use one ``JobSlot`` per independent solver. Starting a job aborts the
previous controller. Check ``finish`` before clearing progress so an
older completion cannot clear a newer job.

.. code-block:: javascript

   import { JobSlot, EditHistory } from "./scientific-studio.js";

   const jobs = new JobSlot();
   const history = new EditHistory(50);
   const request = jobs.start();
   try {
     await fetch("/mesh", {signal: request.signal});
   } finally {
     if (jobs.finish(request)) clearProgress();
   }

Record immutable snapshots before edits. ``step(current, false)`` undoes
an edit and ``step(current, true)`` redoes it. ``publishRuns`` retains
the pinned reference when replacing a solve. ``pinRun`` changes that
reference. ``panelWidth`` clamps a pointer position to panel bounds and
``sliderBounds`` anchors drag limits to the initial value.

Using the shared interface
---------------------------

The Graphite & Copper palette, inspector cards, study tabs and navigation
live in ``frontend/src/design.ts``. Change the shared rules there and refresh
both consumers. The optional **Floor grid** sits beneath the 3D model.
Use ``floorGrid`` for a native grid helper and ``floorGridLayers`` for
centered line segments. Both use the same scale, colors and subdivisions.
The orientation marker remains independent of the grid.

Call ``installStudio()`` once when the application starts. OptiFEM imports
the React components from ``frontend/src/components.tsx`` through its
vendor directory. MomentRT attaches them to dedicated DOM elements using
the browser module. Keep each mounted element separate from any content
that the host replaces during an update.

.. code-block:: javascript

   import { installStudio, mountTheme } from "./scientific-studio.js";

   installStudio();
   mountTheme(document.querySelector("#themeHost"));

With a local checkout, run ``make components`` and open
``build/components.html`` to try the controls without a solver.
Run ``make interfaces`` with both sibling applications installed and
Playwright Chromium available to compare the editors. The test starts
temporary local servers and saves screenshots under ``build/interfaces``.


Field scales and playback
-------------------------

Use ``ScaleRange`` in React or ``mountScale(host, props)`` in a standalone
page. Pass physical sample values, the lower and upper limits, the unit
and the renderer’s color stops. The histogram uses 60 bins with square-root
heights. Set ``scaleFactor`` for an inverse hyperbolic sine mapping or
``log`` for logarithmic data. Pass ``logFloor: 0`` for strictly positive data
when the renderer uses the full logarithmic range.

``PlaybackBar`` accepts a controlled frame index and a seek callback.
``PlanePlayer`` uses the same controls for spatial positions. The standalone
``mountSlices`` adapter accepts grid dimensions, physical extents in mm and a
callback receiving the axis and sample index. Pass null to unmount a player
when leaving its view.
