Scientific Studio
=================

Share scientific units, dimensional expressions and control behavior across browser applications. The Python distribution includes a standalone browser module.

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

Use ``readLightTheme(key)`` and ``saveTheme(key, light)`` with an application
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
