# Configuration file for the Sphinx documentation builder.
#
# This file only contains a selection of the most common options. For a full
# list see the documentation:
# https://www.sphinx-doc.org/en/master/usage/configuration.html

# -- Path setup --------------------------------------------------------------

# If extensions (or modules to document with autodoc) are in another directory,
# add these directories to sys.path here. If the directory is relative to the
# documentation root, use os.path.abspath to make it absolute, like shown here.
#
# import os
# import sys
# sys.path.insert(0, os.path.abspath('.'))

# -- Project information -----------------------------------------------------

project = 'WEKA HOLs'
copyright = '2027, WEKA'
author = 'WEKA Enablement'

# The full version, including alpha/beta/rc tags
release = '1.0.0'


# -- General configuration ---------------------------------------------------

# Add any Sphinx extension module names here, as strings. They can be
# extensions coming with Sphinx (named 'sphinx.ext.*') or your custom
# ones.

extensions = [
    'sphinx.ext.todo',
    'sphinx.ext.ifconfig',
    'sphinx_copybutton',
    'sphinx_design',
    'myst_parser']

# ::: fences for nested blocks, and {.class} before a paragraph or list
myst_enable_extensions = ['colon_fence', 'attrs_block']

# The suffix(es) of source filenames.
# You can specify multiple suffix as a list of string:
#
#source_suffix = ['.rst', '.md']
# source_suffix = '.rst'

source_suffix = {
    '.rst': 'restructuredtext',
    '.txt': 'markdown',
    '.md': 'markdown',
}

# The master toctree document.
master_doc = 'index'

# List of patterns, relative to source directory, that match files and
# directories to ignore when looking for source files.
# This pattern also affects html_static_path and html_extra_path.
#exclude_patterns = []

exclude_patterns = ['build', 'requirements.txt', 'Thumbs.db', '.DS_Store']

# The name of the Pygments (syntax highlighting) style to use.
pygments_style = 'monokai'
pygments_dark_style = 'monokai'

# If true, `todo` and `todoList` produce output, else they produce nothing.
todo_include_todos = True

latex_elements = {
  'extraclassoptions': 'openany,oneside',
  'figure_align': 'H'
}

latex_toplevel_sectioning = 'section'

# -- Options for HTML output -------------------------------------------------

# Furo: https://pradyunsg.me/furo/
# Colors live here; everything else visual is in _static/custom.css.
html_theme = 'furo'

html_static_path = ['_static']
templates_path = ['_templates']

# Furo's default sidebar plus our Light/Dark switch
html_sidebars = {
    "**": [
        "sidebar/brand.html",
        "sidebar/search.html",
        "sidebar/theme-switch.html",
        "sidebar/scroll-start.html",
        "sidebar/nav-heading.html",
        "sidebar/navigation.html",
        "sidebar/scroll-end.html",
    ]
}

html_title = "WEKA Workshops"
html_favicon = "_static/weka-favicon.ico"

html_js_files = ['lab.js']
html_css_files = ['custom.css']

html_baseurl = 'https://wekaworkshops.dev'

html_show_sphinx = False

# The sidebar follows the Light/Dark switch.
_sidebar_light = {
    "color-sidebar-background": "#f6f2fd",
    "color-sidebar-background-border": "#e2d8f3",
    "color-sidebar-brand-text": "#160b2b",
    "color-sidebar-caption-text": "#6a00d1",
    "color-sidebar-link-text": "#3b2f52",
    "color-sidebar-link-text--top-level": "#3b2f52",
    "color-sidebar-item-background--current": "#e3d3fb",
    "color-sidebar-item-background--hover": "#ede4fb",
    "color-sidebar-item-expander-background--hover": "#d8c3f7",
    "color-sidebar-search-background": "#ffffff",
    "color-sidebar-search-background--focus": "#ffffff",
    "color-sidebar-search-border": "#e2d8f3",
    "color-sidebar-search-text": "#160b2b",
    "color-sidebar-search-icon": "#6a00d1",
    # Our own variables, used in custom.css
    "color-sidebar-link-active": "#2d0066",
    "color-sidebar-done": "#0b7a3e",
    "color-switch-background": "#e6dbf7",
}

_sidebar_dark = {
    "color-sidebar-background": "#160b2b",
    "color-sidebar-background-border": "#2b1a4d",
    "color-sidebar-brand-text": "#ffffff",
    "color-sidebar-caption-text": "#b79bf0",
    "color-sidebar-link-text": "#d9d2e8",
    "color-sidebar-link-text--top-level": "#d9d2e8",
    "color-sidebar-item-background--current": "#331c61",
    "color-sidebar-item-background--hover": "#26134a",
    "color-sidebar-item-expander-background--hover": "#3d2370",
    "color-sidebar-search-background": "#21113f",
    "color-sidebar-search-background--focus": "#2a1650",
    "color-sidebar-search-border": "#2b1a4d",
    "color-sidebar-search-text": "#ffffff",
    "color-sidebar-search-icon": "#b79bf0",
    # Our own variables, used in custom.css
    "color-sidebar-link-active": "#ffffff",
    "color-sidebar-done": "#7dffb0",
    "color-switch-background": "#21113f",
}

html_theme_options = {
    "sidebar_hide_name": True,
    "light_logo": "WEKA_logo_light.png",
    "dark_logo": "WEKA_logo.png",
    "light_css_variables": {
        **_sidebar_light,
        "color-brand-primary": "#6a00d1",
        "color-brand-content": "#6a00d1",
        "color-brand-visited": "#6a00d1",
    },
    "dark_css_variables": {
        **_sidebar_dark,
        "color-brand-primary": "#b88cff",
        "color-brand-content": "#b88cff",
        "color-brand-visited": "#b88cff",
        "color-background-primary": "#120d1c",
        "color-background-secondary": "#1a1328",
    },
}
