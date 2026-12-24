"""Share scientific units, dimensional expressions and control behavior across browser applications."""

from importlib.resources import files
from ._version import __version__

__all__ = ["__version__", "browser_module"]


def browser_module() -> bytes:
    """Load the self-contained JavaScript module for local serving.

    Returns
    -------
    bytes
        UTF-8 ES module. Serve as text/javascript without transformations.
    """
    return files(__package__).joinpath("assets", "scientific-studio.js").read_bytes()
