"""Read two capture-weave-language runs; compare matching screenshots and verify geometry."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

def digest(blob):
    return hashlib.sha256(blob).hexdigest()

def read(folder):
    data=json.loads((folder/'comparison.json').read_text())
    rows={(row['language'],row['width'],row['zoom'],row['screen']):row for row in data['capture']}
    assert len(rows)==len(data['capture'])==528
    assert not data['errors']
    for row in rows.values():
        if 'file' in row:
            assert digest((folder/row['file']).read_bytes())==row['sha256']
    return data,rows

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline',type=Path);parser.add_argument('current',type=Path);parser.add_argument('output',type=Path)
    args=parser.parse_args()
    old,before=read(args.baseline);new,after=read(args.current)
    assert old['source']['commit']=='a1abe774e6b8a67489985f65b5f56bbe121bb0a1'
    assert before.keys()==after.keys()
    args.output.mkdir(exist_ok=True,parents=True)
    pairs=[]; findings=[]
    for key,n in after.items():
        o=before[key]
        if n['scrollWidth']>n['viewport']+1 or n['unnamedControls'] or n['unresolvedDescriptions']:
            findings.append(n)
        if 'file' not in n:continue
        assert n['file']==o.get('file')
        with Image.open(args.baseline/o['file']) as left,Image.open(args.current/n['file']) as right:
            a,b=left.convert('RGB'),right.convert('RGB');assert a.size==b.size
            diff=ImageChops.difference(a,b)
            diff_box=diff.getbbox()
            greater=diff.convert('L').point(lambda x: 255 if x else 0)
            row={'image':n['file'],'prior_sha256':o['sha256'],'new_sha256':n['sha256'],'equal':diff_box is None,
                 'changed_pixel_fraction':round(greater.histogram()[255]/(a.width*a.height),6)}
            lang,width,zoom,screen=key
            if width==1280 and zoom==1 and screen=='entry' or width==390 and zoom==1 and screen in {'home','tour','consultation','agenda','timeline','contents','hr','r3'}:
                canvas=Image.new('RGB',(a.width*2+4,a.height+28),'#f4f3f7')
                draw=ImageDraw.Draw(canvas)
                draw.text((8,7),f'v2.3  |  {lang}  |  {screen}',fill='#243146')
                draw.text((a.width+12,7),f'v2.4  |  {lang}  |  {screen}',fill='#243146')
                canvas.paste(a,(0,28));canvas.paste(b,(a.width+4,28))
                dest=args.output/f'compare-{n["file"]}'
                canvas.save(dest,optimize=True)
                row['comparison']=dest.name;row['comparison_sha256']=digest(dest.read_bytes())
            pairs.append(row)
    report={'baseline':old['source'],'current':new['source'],'currentRevision':new['revision'],
            'layouts_inspected':len(after),'languages':['ja','en'],'widths':[320,390,1280],'documentZoom':[1,2],
            'browser':new['browser'],'findings':findings,'pairs':pairs,
            'scope':'Automated keyboard navigation, associated control names and described-by ID resolution, visible states and document width. Human language review, assistive devices and physical devices remain separate.'}
    (args.output/'screen-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(f'{len(after)} layout checks; {len(pairs)} screenshot pairs; {len(findings)} findings')
    if findings: raise SystemExit(1)
if __name__=='__main__':main()
