"""Independent pypdf field/widget audit of private Forgesort exports; metadata only in Git."""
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
 assert len(files)==(10 if folder==folders[0] else 12),(str(folder),len(files))
 for file in files:
  reader=PdfReader(file);fields=reader.get_fields();assert len(fields)==156
  assert str(fields['PROFIL'].get('/V'))=='Forgesort'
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
assert len(rows)==22
report=dict(schema='FOH_N1_FORGESORT_PDF_WIDGETS_V1',status='PASS',scope='22 private PDFs, two actual exporters: 10 profile R3 cases and 12 Scholar/Courtisan cases. Independent canonical field/widget agreement, checkbox appearances and nonempty text. Visual review is recorded separately.',indexSha256=hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),files=22,widgets=3432,rows=rows)
(root/'QA/N1/forgesort-pdf-widget-audit.json').write_text(json.dumps(report,indent=2)+'\n')
for file,pg,out in [(folders[0]/'voie-des-runes-shared.pdf',0,'profile-1'),(folders[0]/'voie-des-runes-shared.pdf',1,'profile-2'),(folders[0]/'voie-des-runes-shared.pdf',2,'profile-annex'),(folders[1]/'Forgesort-scholar-5-0-shared.pdf',-1,'history-complements')]:
 doc=fitz.open(file);doc[pg].get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save('/workspace/scratch/d96a2d2d2b3e/forgesort-'+out+'.png')
for file in [folders[1]/'Forgesort-scholar-5-0-shared.pdf',folders[1]/'Forgesort-courtier-5-3-shared.pdf']:
 doc=fitz.open(file)
 for pg in doc:
  if 'Langues supplémentaires choisies' in pg.get_text() or ('Capacité accordée -' in pg.get_text() and pg.number==len(doc)-1):
   pg.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save('/workspace/scratch/d96a2d2d2b3e/forgesort-'+('scholar' if 'scholar' in file.name else 'courtier')+'-choices.png')
print(json.dumps({k:v for k,v in report.items() if k!='rows'}))
