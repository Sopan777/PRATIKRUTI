"""Extract the Pratikruti questionnaire from the Excel file into src/data/questionnaire.json.
Uses only the Python standard library. Run: python scripts/extract_questions.py
"""
import json, re, zipfile, pathlib
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
XLSX = ROOT / "Latest Pratikruti Questionnaire and Results.xlsx"
OUT = ROOT / "src" / "data" / "questionnaire.json"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}

z = zipfile.ZipFile(XLSX)
shared = [''.join(t.text or '' for t in si.iter('{%s}t' % NS['m']))
          for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS)]
sheet = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))

rows = {}
for r in sheet.find('m:sheetData', NS):
    cells = {}
    for c in r.findall('m:c', NS):
        v = c.find('m:v', NS)
        if v is None:
            continue
        col = re.match(r'[A-Z]+', c.get('r')).group()
        cells[col] = (shared[int(v.text)] if c.get('t') == 's' else v.text).strip()
    rows[int(r.get('r'))] = cells

def group_of(n):
    if n <= 45: return 'guna'
    if n <= 75: return 'dosha'
    if n <= 89: return 'indicator'
    if n <= 149: return 'raashi'
    if n <= 194: return 'nakshatra'
    return 'gotra'

TYPO = {'Poineer': 'Pioneer', 'Visonary': 'Visionary'}
sections, current = [], None
for rn in sorted(rows):
    if rn >= 323:  # prompt + reference tables start here
        break
    c = rows[rn]
    a = c.get('A', '')
    if a.isdigit():
        n = int(a)
        text = re.sub(r'^\d+\.\s*', '', c['B'])
        if current is None or current.get('group') is None:
            current['group'] = group_of(n)
        current['questions'].append({'n': n, 'text': text})
    elif 'C' in c and rn >= 10:
        label = c.get('B') or c['C']
        label = TYPO.get(label, label)
        current = {'label': label, 'code': c['C'], 'group': None, 'questions': []}
        sections.append(current)

# Enrich section metadata
for s in sections:
    g, label = s['group'], s['label']
    if g in ('guna', 'dosha', 'indicator'):
        s['archetype'] = label
    elif g == 'raashi':
        m = re.match(r'(.+?)\s*\((\S+)\s*/\s*(\S+) Traits\)', label)
        s['archetype'], s['raashi'], s['western'] = m.group(1).strip(), m.group(2), m.group(3)
    elif g == 'nakshatra':
        arch, naks = re.split(r'\s+-\s+', label)
        s['archetype'], s['nakshatras'] = arch.strip(), [x.strip() for x in naks.split(',')]
    elif g == 'gotra':
        gotra, arch = re.split(r'\s+[–-]\s+', label)
        s['gotra'], s['archetype'] = gotra.strip(), arch.strip()
    s['id'] = f"{g}-{re.sub(r'[^a-z]+', '-', s['archetype'].lower()).strip('-')}"

counts = [len(s['questions']) for s in sections]
total = sum(counts)
assert total == 234, total
assert sorted(q['n'] for s in sections for q in s['questions']) == list(range(1, 235))

reference = {
    'gunaMotivation': {'Sattva': 'Service, ethics, wisdom', 'Rajas': 'Achievement, impact', 'Tamas': 'Stability, security'},
    'doshaStyle': {'Vata': 'Idea Generator', 'Pitta': 'Decision Maker', 'Kapha': 'Stabilizer'},
    'raashiArchetype': {s['raashi']: s['archetype'] for s in sections if s['group'] == 'raashi'},
    'raashiWestern': {s['raashi']: s['western'] for s in sections if s['group'] == 'raashi'},
    'nakshatraArchetype': {n: s['archetype'] for s in sections if s['group'] == 'nakshatra' for n in s['nakshatras']},
    'gotraArchetype': {s['gotra']: s['archetype'] for s in sections if s['group'] == 'gotra'},
}

data = {
    'title': rows[1]['B'],
    'scale': [
        {'value': 1, 'label': 'Strongly disagree'}, {'value': 2, 'label': 'Disagree'},
        {'value': 3, 'label': 'Neutral'}, {'value': 4, 'label': 'Agree'},
        {'value': 5, 'label': 'Strongly agree'}],
    'instructions': [rows[4]['A'], rows[5]['A']],
    'sections': sections,
    'reference': reference,
    'promptTemplate': rows[323]['B'],
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
print(f"Wrote {OUT} with {len(sections)} sections, {total} questions")
for s in sections:
    print(f"  {s['group']:9} {s['id']:32} {len(s['questions'])}")
