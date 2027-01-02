"""Independent pypdf field/widget audit of private Prêtre exports; metadata only in Git."""
import hashlib,json,sys
from pathlib import Path
from pypdf import PdfReader
import fitz
root=Path(__file__).resolve().parents[1]
folders=[Path(x) for x in sys.argv[1:]]
assert len(folders)==2
rows=[]
for folder in folders:
 files=sorted(folder.glob('*.pdf'))
 assert len(files)==(84 if folder==folders[0] else 12),(str(folder),len(files))
 for file in files:
  reader=PdfReader(file);fields=reader.get_fields();assert len(fields)==156
  assert str(fields['PROFIL'].get('/V'))=='Prêtre'
  widgets=0
  for page in reader.pages:
   for ref in page.get('/Annots',[]):
    widget=ref.get_object()
    if widget.get('/Subtype')!='/Widget':continue
    widgets+=1;field=widget.get('/Parent',widget).get_object();name=str(field['/T']);assert name in fields
    assert fields[name].get('/V')==field.get('/V'),(file.name,name)
    normal=widget['/AP']['/N'].get_object();assert normal
    if field.get('/FT')=='/Btn':assert widget.get('/AS') in normal
    else:assert normal.get_data()
  assert widgets==156
  doc=fitz.open(file);assert len(doc)>2
  for pg in doc:
   assert pg.get_text().strip(),(file.name,pg.number)
  rows.append(dict(group=folder.name,filename=file.name,fields=156,widgets=widgets,pages=len(doc),sha256=hashlib.sha256(file.read_bytes()).hexdigest(),status='PASS'))
assert len(rows)==96
report=dict(schema='FOH_N1_PRETRE_PDF_WIDGETS_V1',status='PASS',scope='96 private PDFs, two actual exporters: 84 profile and religion cases and 12 Scholar/Courtisan cases. Independent canonical field/widget agreement, checkbox appearances and nonempty text. Visual review is recorded separately.',indexSha256=hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),files=96,widgets=14976,rows=rows)
(root/'QA/N1/pretre-pdf-widget-audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='rows'}))
