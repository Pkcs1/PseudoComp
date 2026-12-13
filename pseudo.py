"""Backward-compatible CLI shim for `python pseudo.py <file.pseudo>`."""

import sys

from compiler.cli import main, run_source

__all__ = ["run_source", "main"]

if __name__ == "__main__":
    sys.exit(main())
