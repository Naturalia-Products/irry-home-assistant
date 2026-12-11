#!/usr/bin/env python3
"""Build dist/irry-the-seven.js: the source with the texts it uses inlined.

Texts: i18n.json, plus, inside the firmware repository, the device UI translations
(../src/ui/i18n/<part>/<lang>.json and ../modules/<id>/ui/i18n/<part>/<lang>.json, only the keys the source asks for with t('key') or K('key')).
  build.py                 write dist/irry-the-seven.js
  build.py --export DIR    also write the standalone repository tree to DIR, with i18n.json
                           holding every text it needs (no UI translations required there), LICENSE
                           and test/fixtures/ with only the firmware files the tests read (FIXTURES of
                           test/fake.cjs)
"""
import json
import pathlib
import re
import shutil
import sys


def json_no_nan(name):
    """parse_constant of every json.load(s) in this file: NaN, Infinity and -Infinity are not JSON (RFC 8259
    section 6) and no device or agent writes them (nat::jnum writes null), so one in the input is an error."""
    raise ValueError("not JSON: " + name)


HA = pathlib.Path(__file__).resolve().parent
UI = HA.parent / 'src' / 'ui'
FILES = ['LICENSE', 'README.md', 'build.py', 'hacs.json', 'src/irry-the-seven.js', 'test/fake.cjs', 'test/test.cjs', 'test/preview.html',
         'blueprints/automation/irry_the_seven_security.yaml']


def langs(extra):
    """The languages of the card: inside the firmware repository the firmware's own list (LANGS[] of src/devboot.h,
    read by tools/fwconst.py, the one reader, ENG-01); in the exported repository the languages of its i18n.json,
    which the export wrote from that same list. English first: en.json is the source of the texts (spec section 10.1)."""
    tools = HA.parent / 'tools'
    if (tools / 'fwconst.py').exists():
        sys.path.insert(0, str(tools))
        import fwconst  # noqa: E402  the firmware constants reader of the device UI builds
        codes = fwconst.fw_langs()
    else:
        codes = list(extra)
    return ['en'] + [c for c in codes if c != 'en']


def fixture_list():
    """The firmware files the strategy tests read: {name under test/fixtures/: path from IT7/ in the firmware
    repository}, the FIXTURES list of test/fake.cjs (the one list, ENG-01), which --export copies."""
    m = re.search(r'/\*FIXTURES\*/(.*?)/\*END\*/', (HA / 'test' / 'fake.cjs').read_text(), re.S)
    return json.loads(m.group(1), parse_constant=json_no_nan)


def fixture(name):
    """Path of the listed firmware file name: test/fixtures/<name> in the exported repository (the one that has that
    folder, as test/fake.cjs decides), else its source in the firmware repository; never a path outside the exported
    tree. A name not in the list raises KeyError in the firmware repository."""
    exp = HA / 'test' / 'fixtures'
    return exp / name if exp.exists() else HA.parent / fixture_list()[name]


def ctl_texts():
    # Blocked Controls: control -> code -> text keys, from the firmware's controls.json (codes without a key: none).
    codes = json.loads(fixture('controls.json').read_text(), parse_constant=json_no_nan)['codes']
    return {c: {k: (v['key'] if isinstance(v['key'], list) else [v['key']]) for k, v in cs.items() if v.get('key')}
            for c, cs in codes.items()}


# Text keys the source composes at run time: the device messages msg_<code>[_ok], the words of their
# arguments mw_<argument>_<word> (eventText) and the refusal texts e_<code> of the actions' error codes (errText,
# as the device page's emsg); every key of the English UI texts with these prefixes is inlined.
EV_KEYS = ('msg_', 'mw_', 'e_')


def fw_values():
    # {fw_<name>} placeholders: firmware values, read by the device UI's builder from the firmware headers (the one
    # copy); filled here at build time. The exported repository has no firmware and no placeholders left: {}.
    if not (UI / 'build_ui.py').exists():
        return {}
    sys.path.insert(0, str(UI))
    import build_ui  # noqa: E402  the device UI's builder, which owns the FW_TEXT table
    return build_ui.fw_text()


def texts(src):
    fwv = fw_values()
    dyn = set()
    for ui_file in sorted((UI / 'i18n').glob('*/en.json')) + sorted(UI.parent.parent.glob('modules/*/ui/i18n/*/en.json')):
        dyn |= {k for k in json.loads(ui_file.read_text(), parse_constant=json_no_nan) if k.startswith(EV_KEYS)}
    keys = {k for k in re.findall(r"(?:\b|_)[tK]\('([a-z0-9_]+)'", src) if not k.endswith('_')}
    keys |= {k for cs in ctl_texts().values() for ks in cs.values() for k in ks}
    keys |= dyn  # the messages of the device (Last Event): keys composed from the code, never written in the source
    keys |= {'dm_' + m for m in re.search(r"const MODES = \[([^\]]*)\]", src).group(1).replace("'", '').replace(' ', '').split(',')}
    extra = json.loads((HA / 'i18n.json').read_text(), parse_constant=json_no_nan)
    # The exported repository has no UI texts: its i18n.json, written by --export, holds the composed keys.
    keys |= {k for k in extra.get('en', {}) if k.startswith(EV_KEYS)}
    out, missing = {}, []
    for lang in langs(extra):
        ui = {}
        # one file per UI part: the shared parts, then the modules' own (modules/<id>/ui/i18n/<part>/)
        for ui_file in sorted((UI / 'i18n').glob(f'*/{lang}.json')) + sorted(UI.parent.parent.glob(f'modules/*/ui/i18n/*/{lang}.json')):
            ui.update(json.loads(ui_file.read_text(), parse_constant=json_no_nan))
        both = {**ui, **extra.get(lang, {})}
        out[lang] = {k: re.sub(r'\{(fw_\w+)\}', lambda m: str(fwv.get(m.group(1), m.group(0))), both[k])
                     for k in sorted(keys) if k in both}
        missing += [f'{lang}:{k} {{{p}}}' for k, v in out[lang].items() for p in re.findall(r'\{(fw_\w+)\}', v)]
        missing += [f'{lang}:{k}' for k in sorted(keys) if k not in both]
    if missing:
        sys.exit('missing texts: ' + ' '.join(missing))
    return out


def dump(d):
    return '{\n' + ',\n'.join(f'  "{l}": ' + json.dumps(v, ensure_ascii=False, allow_nan=False) for l, v in d.items()) + '\n}\n'


def main():
    src = (HA / 'src' / 'irry-the-seven.js').read_text()
    out = texts(src)
    blob = json.dumps(out, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
    dist = re.sub(r'/\*I18N\*/.*?/\*END\*/', lambda m: blob, src, count=1, flags=re.S)
    ctl = json.dumps(ctl_texts(), separators=(',', ':'), allow_nan=False)
    dist = re.sub(r'/\*CTL\*/.*?/\*END\*/', lambda m: ctl, dist, count=1, flags=re.S)
    # One scope: loaded as a module or as a classic script, nothing leaks into the page.
    dist = '(() => {\n' + dist + '})();\n'
    (HA / 'dist').mkdir(exist_ok=True)
    (HA / 'dist' / 'irry-the-seven.js').write_text(dist)
    print(f'dist/irry-the-seven.js: {len(out["en"])} keys x {len(out)} languages, {len(dist)} bytes')
    if len(sys.argv) == 3 and sys.argv[1] == '--export':
        to = pathlib.Path(sys.argv[2])
        for f in FILES + ['dist/irry-the-seven.js']:
            (to / f).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(HA / f, to / f)
        # test/fixtures/ holds exactly the listed files: rebuilt, so a fixture dropped from the list leaves the tree.
        fix = to / 'test' / 'fixtures'
        shutil.rmtree(fix, ignore_errors=True)
        for name in fixture_list():
            src = fixture(name)
            if src.is_dir():
                shutil.copytree(src, fix / name)
            else:
                (fix / name).parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(src, fix / name)
        # No firmware code in the export: only the argument name of nat::MSG_ARG_MIN, as msgArgMin() of
        # test/fake.cjs reads it in the firmware repository.
        h = (HA.parent / 'modules' / 'core' / 'fw' / 'msgval.h').read_text()
        arg = re.search(r'MSG_ARG_MIN\[\]\s*=\s*"(\w+)"', h).group(1)
        (fix / 'msgval.json').write_text(json.dumps({'MSG_ARG_MIN': arg}, allow_nan=False) + '\n')
        (to / 'i18n.json').write_text(dump(out))
        print(f'exported to {to}')


if __name__ == '__main__':
    main()
