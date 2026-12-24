"""Check the installed wheel outside the source checkout."""

from scientific_studio import browser_module

module = browser_module().decode("utf-8")
assert "displayQuantity" in module
assert "MIT License" in module
