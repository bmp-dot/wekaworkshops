# WEKA Workshops

Hands-on labs written in Markdown and reStructuredText, built with Sphinx (Furo theme) and hosted on Read the Docs.

## Preview locally

```bash
pip install -r source/requirements.txt
sphinx-build -b html source build
open build/index.html
```

## Where things live

- `source/index.rst`: landing page and navigation
- `source/<module>/`: one folder per lab page, with its images
- `source/conf.py`: theme settings and brand colors
- `source/_static/custom.css`: all other styling
