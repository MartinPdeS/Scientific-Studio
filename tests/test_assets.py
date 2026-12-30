"""Verify public asset access and version metadata."""

from importlib.metadata import version
import scientific_studio


def test_browser_module():
    """The wheel serves an ES module and carries its license."""
    module = scientific_studio.browser_module()
    assert b"export" in module and b"MIT License" in module
    assert b"parseQuantity" in module


def test_version():
    """Compare the public version with installed distribution metadata."""
    assert version("Scientific-Studio") == scientific_studio.__version__


def test_plot_module():
    """The standalone editor can mount independently of the Studio shell."""
    assert b"mountPlot" in scientific_studio.plot_module()
