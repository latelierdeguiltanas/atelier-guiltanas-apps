"""Read generated official PDFs independently of pdf-lib. Publish metadata only."""
import hashlib
import json
import sys
from pathlib import Path
from pypdf import PdfReader

rows = []
for folder in sys.argv[1:]:
    for filename in sorted(Path(folder).glob('*.pdf')):
        reader = PdfReader(filename)
        fields = reader.get_fields()
        assert len(fields) == 156, (filename.name, len(fields))
        widgets = 0
        for page in reader.pages:
            for ref in page.get('/Annots', []):
                widget = ref.get_object()
                if widget.get('/Subtype') != '/Widget':
                    continue
                widgets += 1
                field = widget.get('/Parent', widget).get_object()
                name = str(field['/T'])
                assert name in fields, (filename.name, name)
                assert fields[name].get('/V') == field.get('/V'), (filename.name, name)
                normal = widget['/AP']['/N'].get_object()
                assert normal, (filename.name, name)
                if field.get('/FT') == '/Btn':
                    assert widget.get('/AS') in normal, (filename.name, name)
                else:
                    assert normal.get_data(), (filename.name, name)
        assert widgets == 156, (filename.name, widgets)
        rows.append({'group': filename.parent.name, 'filename': filename.name,
                     'fields': len(fields), 'widgets': widgets,
                     'sha256': hashlib.sha256(filename.read_bytes()).hexdigest(), 'status': 'PASS'})
assert len(rows) == 90, len(rows)
report = {'schema': 'FOH_N1_OFFICIAL_PDF_WIDGET_AUDIT_V1', 'status': 'PASS',
          'scope': 'Independent pypdf: canonical field/widget values agree; normal appearance stream exists; checkbox appearance states exist. Visual rendering inspected separately.',
          'files': len(rows), 'fields': sum(r['fields'] for r in rows),
          'widgets': sum(r['widgets'] for r in rows), 'rows': rows}
destination = Path(__file__).resolve().parent.parent / 'QA/N1/official-pdf-widget-audit.json'
destination.write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({k: v for k, v in report.items() if k != 'rows'}))
