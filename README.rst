Scientific-Studio
=================

|mps-pypi| |mps-downloads| |mps-pypi-release|

|mps-conda| |mps-conda-downloads| |mps-conda-release|

Build consistent simulation workspaces in OptiFEM Studio and MomentRT Studio. Share scientific units, dimensional expressions, edit history, solver cancellation, command navigation, mesh density icons and PNG export across browser applications.

|mps-docs| |mps-python|


Documentation
-------------

Use the `Scientific-Studio documentation <https://martinpdes.github.io/Scientific-Studio/docs/latest/>`__ to work through
examples and look up the inputs and return values of individual functions.

Optical fields
--------------

Use opticalProfile(x, y) on nonnegative samples with increasing distances. It returns the peak index, FWHM, half the 1/e² width and the first post-peak 1/e distance when crossings are resolved.

Plot analysis
-------------

Drag the three opacity handles to adjust volume visibility. Keep named measurement points on plots and use Measure to show half-height crossings. In the figure editor, unwrap phase in radians, align phase curves on their common domain or estimate group delay from phase versus frequency in Hz using the positive time exponent convention. Adjacent phase steps must stay below π. Estimate Q from isolated power resonances with a zero baseline. Use the amplitude or power dB operation for a peak reference, local order for positive errors versus spacing, or Pareto selection for a cost curve sorted by strictly increasing cost.

Installation
------------

.. code-block:: console

   python -m pip install Scientific-Studio

Export the browser module locally.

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

Workspace controls
------------------

The Graphite & Copper theme supplies consistent colors, typography and 3D geometry grids. Both Studios use the same navigation, project tabs, file actions, inspector headings and collapse controls, viewport toolbar, field view selector and activity tabs. The editor sidebar stays 168 pixels wide and scrolls vertically on short screens. Each application supplies its own model data and solver actions.

In either 3D editor, Shift-click **Iso** or press **Shift+V** to open view options. Press **F** to frame the selection. Use the left and right bracket keys to revisit camera positions without changing the model. The same menu saves views in the browser, opens a fullscreen presentation and exports images or video.

From a development checkout, run ``make components`` and open ``build/components.html`` offline. Switch between light and dark themes and use the arrow keys to move through the navigation rail.

Run ``make interfaces`` with both Studio checkouts installed alongside this repository and Playwright Chromium available. Review the screenshots in ``build/interfaces/`` at desktop, tablet and phone widths.

Interactive plots and optional views
------------------------------------

Keep one main 3D view by default. In OptiFEM Studio, open **Views and layers** on a solved surface or slice to add a second camera. Drag the divider or use its arrow keys. Close the extra view to restore the full canvas. The layer controls use the same appearance settings as the main view.

Open **Views and layers** to access camera tools, probes and exports. For an angle, pick the first endpoint, the vertex and the second endpoint. **Export probe coordinates** saves annotation coordinates and units.

Expand a plot to fullscreen for detailed work. **A–B CSV** exports original samples between the two cursors, fitted values and residuals.

Shift-drag a box to zoom one or both axes. **Axes** sets numeric limits, log scales, markers, line width, grid and export background. Choose a PNG scale from 1× to 4×. Double-click to fit.

Pin two samples on one curve to integrate the interval and compute the sample mean. **Linear fit** overlays an unweighted least-squares fit in physical coordinates. Gaps and repeated or decreasing coordinates disable interval analysis.

Use a plot legend to hide a series. Drag to pan, zoom with the plus and minus buttons and press **Fit** to restore the axes. Click two samples to read their signed differences. Arrow keys move the cursor and Enter pins it. CSV includes all source samples, even for hidden series. PNG and SVG export the visible plot.

**Measure** works on original samples over the full domain. Area uses the trapezoidal rule and is omitted for gaps or non-increasing coordinates. FWHM assumes a nonnegative signal and a zero baseline. It uses linear interpolation at the nearest half-height crossings around the largest sample. A missing crossing leaves the width unavailable. Width has the horizontal axis unit and area has the product of the axis units.

.. code-block:: javascript

   import { mountScientificPlot } from "./scientific-studio.js";

   const host = document.querySelector("#plot");
   host.style.height = "320px";
   mountScientificPlot(host, {
     horizontal: "Distance (µm)",
     vertical: "Temperature (K)",
     series: [{ name: "Centerline", x: [0, 1, 2], y: [298, 312, 304] }],
   });

Scientific Plot
---------------

Write the standalone ES module to a web application's static directory.

.. code-block:: python

   from pathlib import Path
   from scientific_studio import plot_module

   Path("scientific-plot.js").write_bytes(plot_module())

Mount a plot inside an element with a defined height.

.. code-block:: javascript

   import { mountPlot } from "./scientific-plot.js";
   const chart = mountPlot(document.getElementById("trace"), {
     horizontal: "Time (s)", vertical: "Power (W)",
     series: [{name: "Detector", x: [0, 1, 2], y: [1, 4, 2]}]
   });

**Figure editor** freezes each added panel. Drag saved panels to reorder. Import two-column CSV in the same units as the active plot. Comparison uses linear interpolation within the reference domain. Zero denominators leave gaps. L¹, L² and L∞ are discrete sample norms.

Spectra require uniform spacing and use a one-sided rectangular window with zero padding to a power of two. Power is mean-square per bin. Fits are unweighted. Standard errors use the local linear approximation. Inspect residuals before interpreting a fit.

Matrix plots treat aligned curves as consecutive rows. Vector and streamline previews use the scalar gradient in X and row index coordinates. Use polar plots with nonnegative radii and angles in degrees. Python export uses NumPy and Matplotlib and accepts an output filename. Choose PDF, EPS, TIFF or PNG by extension.

Contributing
------------

|mps-ci| |mps-coverage|

For development setup, tests, and pull requests, see the `contributing guide <https://github.com/MartinPdeS/Scientific-Studio/blob/HEAD/CONTRIBUTING.md>`__.

Contact
-------

For questions, contact Martin Poinsinet de Sivry-Houle.

License
-------

Scientific-Studio is licensed under `MIT <https://github.com/MartinPdeS/Scientific-Studio/blob/HEAD/LICENSE>`__.

.. |mps-python| image:: https://img.shields.io/pypi/pyversions/scientific-studio.svg?style=flat&labelColor=282D35&logoColor=white&label=Python&logo=python&color=505E70
   :height: 22px
   :alt: Supported Python versions
   :target: https://pypi.org/project/scientific-studio/

.. |mps-pypi| image:: https://img.shields.io/pypi/v/scientific-studio.svg?style=flat&labelColor=282D35&logoColor=white&label=PyPI&logo=pypi&color=23679C
   :width: 110px
   :height: 22px
   :alt: PyPI version
   :target: https://pypi.org/project/scientific-studio/

.. |mps-downloads| image:: https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fpepy.tech%2Fbadge%2Fscientific-studio&query=%28%2F%2F%2A%5Blocal-name%28%29%3D%27text%27%5D%29%5Blast%28%29%5D%2Ftext%28%29&style=flat&labelColor=282D35&logoColor=white&label=Total+downloads&logo=simpleanalytics&color=23679C
   :width: 165px
   :height: 22px
   :alt: Total PyPI downloads
   :target: https://pepy.tech/projects/scientific-studio

.. |mps-pypi-release| image:: https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fpypi.org%2Frss%2Fproject%2Fscientific-studio%2Freleases.xml&query=substring%28%2Frss%2Fchannel%2Fitem%5B1%5D%2FpubDate%2C+6%2C+11%29&style=flat&labelColor=282D35&logoColor=white&label=Released&logo=pypi&color=23679C
   :width: 167px
   :height: 22px
   :alt: Latest PyPI release date
   :target: https://pypi.org/project/scientific-studio/#history

.. |mps-docs| image:: https://img.shields.io/github/actions/workflow/status/MartinPdeS/Scientific-Studio/deploy_documentation.yml?style=flat&labelColor=282D35&logoColor=white&label=Docs&logo=readthedocs
   :height: 22px
   :alt: Documentation
   :target: https://martinpdes.github.io/Scientific-Studio/docs/latest/

.. |mps-ci| image:: https://img.shields.io/github/actions/workflow/status/MartinPdeS/Scientific-Studio/tests.yml?style=flat&labelColor=282D35&logoColor=white&label=Tests&logo=githubactions
   :height: 22px
   :alt: Tests
   :target: https://github.com/MartinPdeS/Scientific-Studio/actions/workflows/tests.yml

.. |mps-coverage| image:: https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fraw.githubusercontent.com%2FMartinPdeS%2FScientific-Studio%2Fpython-coverage-comment-action-data%2Fbadge.svg&query=%28%2F%2F%2A%5Blocal-name%28%29%3D%27text%27%5D%29%5Blast%28%29%5D%2Ftext%28%29&style=flat&labelColor=282D35&logoColor=white&label=Coverage&logo=codecov&color=505E70
   :height: 22px
   :alt: Test coverage
   :target: https://htmlpreview.github.io/?https://github.com/MartinPdeS/Scientific-Studio/blob/python-coverage-comment-action-data/htmlcov/index.html

.. |mps-conda| image:: https://img.shields.io/conda/vn/martinpdes/scientific-studio?style=flat&labelColor=282D35&logoColor=white&label=Conda&logo=anaconda&color=286A50
   :width: 110px
   :height: 22px
   :alt: Conda version
   :target: https://anaconda.org/martinpdes/scientific-studio

.. |mps-conda-downloads| image:: https://img.shields.io/conda/dn/martinpdes/scientific-studio?style=flat&labelColor=282D35&logoColor=white&label=Total+downloads&logo=simpleanalytics&color=286A50
   :width: 165px
   :height: 22px
   :alt: Total Conda downloads
   :target: https://anaconda.org/martinpdes/scientific-studio

.. |mps-conda-release| image:: https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fanaconda.org%2Fmartinpdes%2Fscientific-studio%2Fbadges%2Flatest_release_date.svg&query=%28%2F%2F%2A%5Blocal-name%28%29%3D%27text%27%5D%29%5Blast%28%29%5D%2Ftext%28%29&style=flat&labelColor=282D35&logoColor=white&label=Released&logo=anaconda&color=286A50
   :width: 167px
   :height: 22px
   :alt: Latest Conda release date
   :target: https://anaconda.org/martinpdes/scientific-studio
