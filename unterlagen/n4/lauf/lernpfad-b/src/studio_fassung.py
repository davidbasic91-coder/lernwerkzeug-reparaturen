#!/usr/bin/env python3
"""Write the importable «Studio» variant of a built dossier HTML. It prints like the main dossier.

What the variant loses compared with the main dossier:
  - the InDesign marks data-baustein and data-lz on the pages;
  - automatic task and knowledge numbers: «AUFTRAG A1», «WISSEN W1» and the like become fixed text,
    so reordering pages does not renumber them.
The variant file still contains the page script, but a document imported into the Studio does not: typed
answers are not saved by it there. The importer also keeps part of the blocks rigid (html_legacy).
Page styles and the class «slim» of the footer are not lost, they are only written in another form
(CSS rule per page id, attribute data-slim). Some field heights move from rules on textarea[data-k]
to the notes block or to the table cell. The main dossier stays the file to use for everything else.

Usage: python3 studio_fassung.py <dossier.html> <out.html>      exit 0 = written, 1 = failed
As a module: write_variant(source, target). Standard library only, no Studio code involved.
"""
from __future__ import annotations

import argparse
import pathlib
import re
import sys
from html.parser import HTMLParser

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import lw_gebaut

STYLE = re.compile(r'(<style[^>]*>)(.*?)(</style>)', re.S)
SECTION = re.compile(r'<section\b[^>]*>')
BAND_NUMBER = re.compile(r'(<span class="tag">(?:AUFTRAG|WISSEN|LÖSUNG|ZUSAMMENFASSUNG)) ([AWL]\d+</span>)')
FIELD_HEIGHT = re.compile(r'#(\w+) :has\(> textarea\[data-k="(\d+)"\]\)\{height:([\d.]+)px!important\}')
OWN_NOTES_HEIGHT = re.compile(r'((?:#\w+ \.notes\.nt,?)+)\{height:var\(--nh,30mm\)!important\}')
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


class ConversionError(Exception):
    """The dossier cannot be turned into a Studio variant."""


# ---------------------------------------------------------------- element tree with source offsets

class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent = tag, dict(attrs), parent
        self.children = []
        self.start = self.tag_end = 0     # offsets of the start tag in the source text

    @property
    def classes(self):
        return (self.attrs.get('class') or '').split()

    def walk(self):
        yield self
        for child in self.children:
            yield from child.walk()


class TreeBuilder(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.line_starts = [0] + [m.end() for m in re.finditer('\n', source)]
        self.root = self.current = Node('#root', {}, None)

    def _add(self, tag, attrs):
        node = Node(tag, attrs, self.current)
        line, column = self.getpos()
        node.start = self.line_starts[line - 1] + column
        node.tag_end = node.start + len(self.get_starttag_text())
        self.current.children.append(node)
        return node

    def handle_starttag(self, tag, attrs):
        node = self._add(tag, attrs)
        if tag not in VOID:
            self.current = node

    def handle_startendtag(self, tag, attrs):
        self._add(tag, attrs)

    def handle_endtag(self, tag):
        node = self.current
        while node is not None and node.tag != tag:
            node = node.parent
        if node is not None and node.parent is not None:
            self.current = node.parent


def parse(source):
    builder = TreeBuilder(source)
    builder.feed(source)
    builder.close()
    return builder.root


# ---------------------------------------------------------------- one step per import blocker
# Every step takes the whole source and returns (source, number of changes).

def edit_css(src, change):
    return STYLE.sub(lambda m: m.group(1) + change(m.group(2)) + m.group(3), src)


def append_css(src, rules):
    """Append rules to the last style element before the first page."""
    pos = src.rfind('</style>', 0, src.find('<section'))
    if pos < 0:
        raise ConversionError('no <style> element before the first page')
    return src[:pos] + '\n' + rules + '\n' + src[pos:]


def footer_bar(src):
    """The importer wants class="faden2" exactly: the modifier class «slim» becomes the attribute data-slim."""
    src, count = re.subn(r'<div class="faden2 slim">', '<div class="faden2" data-slim>', src)
    if count:
        src = edit_css(src, lambda css: css.replace('.faden2.slim', '.faden2[data-slim]'))
    return src, count


def page_styles(src):
    """A page section may only carry class and id. style="…" moves into a rule #id{…}; the selector
    .page[style*="--prog"] becomes a selector of the same weight over the same pages."""
    rules, without_progress, with_progress = [], [], []

    def move(match):
        tag = match.group(0)
        page_id = re.search(r'\bid="([^"]*)"', tag)
        style = re.search(r'\sstyle="([^"]*)"', tag)
        if page_id:
            (with_progress if style and '--prog' in style.group(1) else without_progress).append(page_id.group(1))
        if not style or not page_id:
            return tag
        rules.append(f'#{page_id.group(1)}{{{style.group(1)}}}')
        return tag.replace(style.group(0), '')

    src = SECTION.sub(move, src)
    if with_progress:
        # no comma inside the selector: the importer splits selector lists at every comma
        selector = '.page.page'
        if without_progress:
            selector += ':where(' + ''.join(f':not(#{p})' for p in without_progress) + ')'
        src = edit_css(src, lambda css: css.replace('.page[style*="--prog"]', selector))
    if rules:
        src = append_css(src, '\n'.join(rules))
    return src, len(rules)


def indesign_marks(src):
    """data-baustein and data-lz sit on page sections and block the import: they are removed there."""
    total = 0

    def strip(match):
        nonlocal total
        tag, count = re.subn(r'\sdata-(?:baustein|lz)="[^"]*"', '', match.group(0))
        total += count
        return tag

    return SECTION.sub(strip, src), total


def band_numbers(src):
    """The Studio counts «AUFTRAG A1» or «WISSEN W6» itself, in page order. A no-break space keeps the
    importer from recognising the number, so the printed text stays as written."""
    return BAND_NUMBER.subn('\\1\u00a0\\2', src)


def field_heights(src):
    """Field heights hang on textarea[data-k]. In the blocks the Studio rebuilds (notes, table.fill g3/g4)
    that attribute is lost, and the height with it. Notes: the height becomes the block's own value --nh.
    table.fill g3/g4: the selector names the cell by position. All other rules stay as they are."""
    tree = parse(src)
    pages = {n.attrs.get('id'): n for n in tree.walk() if n.tag == 'section' and 'page' in n.classes}
    fields = {(page_id, n.attrs['data-k']): n for page_id, page in pages.items() for n in page.walk()
              if n.tag == 'textarea' and 'data-k' in n.attrs}
    # pages whose own rule «#id .notes.nt{height:var(--nh)}» outweighs the :has rule, which therefore never applied
    own_height = {page_id for selectors in OWN_NOTES_HEIGHT.findall(src) for page_id in re.findall(r'#(\w+)', selectors)}
    new_tags, new_rules = [], {}       # (start, end, new start tag) / old rule -> new rule
    for match in FIELD_HEIGHT.finditer(src):
        page_id, key, height = match.groups()
        field = fields.get((page_id, key))
        if field is None:
            continue
        holder, block = field.parent, field
        while block.parent is not pages[page_id]:
            block = block.parent
        if holder is block and block.classes == ['notes', 'nt']:
            if page_id not in own_height:
                tag = src[block.start:block.tag_end]
                value = f'--nh:{float(height) * 25.4 / 96:.4f}mm'
                tag = (re.sub(r'style="[^"]*"', f'style="{value}"', tag) if 'style=' in tag
                       else tag[:-1] + f' style="{value}">')
                new_tags.append((block.start, block.tag_end, tag))
            new_rules[match.group(0)] = ''
        elif block.tag == 'table' and 'fill' in block.classes and {'g3', 'g4'} & set(block.classes):
            tables = [n for n in pages[page_id].children if n.tag == 'table']
            row = holder.parent
            rows = [n for n in row.parent.children if n.tag == 'tr']
            selector = (f'#{page_id} table.fill:nth-of-type({tables.index(block) + 1}) '
                        f'tr:nth-child({rows.index(row) + 1})>td:nth-child({row.children.index(holder) + 1})')
            new_rules[match.group(0)] = f'{selector}{{height:{height}px!important}}'
    for start, end, tag in sorted(new_tags, reverse=True):
        src = src[:start] + tag + src[end:]
    src = FIELD_HEIGHT.sub(lambda m: new_rules.get(m.group(0), m.group(0)), src)
    return src, len(new_rules)


STEPS = [('footer bars', footer_bar), ('page styles', page_styles), ('InDesign marks', indesign_marks),
         ('band numbers', band_numbers), ('field heights', field_heights)]


def convert(src):
    """Return (variant source, {step name: number of changes}). Raises ConversionError."""
    if not any('page' in (re.search(r'\bclass="([^"]*)"', t) or ['', ''])[1].split() for t in SECTION.findall(src)):
        raise ConversionError('no page sections found')
    counts = {}
    for name, step in STEPS:
        src, counts[name] = step(src)
    left = [t for t in SECTION.findall(src) if re.search(r'\s(?:data-baustein|data-lz|style)=', t)]
    if left:
        raise ConversionError(f'{len(left)} page sections still carry marks or styles, first: {left[0][:200]}')
    return src, counts


def write_variant(source, target):
    """Read the dossier `source` and write its Studio variant to `target`. Nothing is written on failure."""
    source, target = pathlib.Path(source).resolve(), pathlib.Path(target).resolve()
    if source == target:
        raise ConversionError('output must differ from input')
    variant, counts = convert(lw_gebaut.ohne_kennzeichen(source.read_text(encoding='utf-8')))
    lw_gebaut.schreibe(str(target), variant, 'lernpfad-bauen-studio')
    return counts


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('html')
    parser.add_argument('target')
    args = parser.parse_args(argv)
    try:
        counts = write_variant(args.html, args.target)
    except Exception as error:
        print(f'Studio variant failed: {type(error).__name__}: {error}', file=sys.stderr)
        return 1
    print(', '.join(f'{name}: {n}' for name, n in counts.items()))
    return 0


if __name__ == '__main__':
    sys.exit(main())
