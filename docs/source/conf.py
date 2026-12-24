"""Build the Scientific-Studio guide using the shared scientific documentation theme."""

from pathlib import Path
import tomllib
from martinpdes_docs import configure

source = Path(__file__).resolve().parent
metadata = tomllib.loads((source.parents[1] / "pyproject.toml").read_text())["project"]
globals().update(
    configure(
        project="Scientific Studio",
        package="scientific_studio",
        version=metadata["version"],
        repository="MartinPdeS/Scientific-Studio",
        docs_root=source,
        profile="tutorial-first",
        include_gallery=False,
    )
)
html_logo = None
html_favicon = None
