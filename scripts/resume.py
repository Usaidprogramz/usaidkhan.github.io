"""Build a one-page résumé from curated experience and recent public work."""
import os, json, re, unicodedata
from urllib.request import Request, urlopen
from urllib.parse import quote, urlencode
from pathlib import Path
from datetime import datetime
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fonts
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit

OWNER = 'Usaidprogramz'
BASE = 'https://github.com/' + OWNER
SITE = 'https://usaidprogramz.github.io/usaidkhan.github.io/'
PDF = Path('Muhammad_Usaid_CV.pdf')
# These projects already appear in the curated résumé or predate automatic discovery.
BASELINE = {1441079279, 874333898, 1185139546, 1343081271}
COLLECTIONS = {
    1333384371: {'NumPy Linear Regression project'},
    1355808866: {'DecodeLabs_Project2_Fraud_Detection',
                 'DecodeLabs_Project_1_Advanced_EDA_Feature_Engineering',
                 'DecodeLabs_Project_3_Customer_Segmentation'},
    820869530: {'Car Praking', 'OOPS_PROJECT'},
}
SUPPORT = re.compile(r'(?:[.].*|assets?|docs?|documentation|src|source|scripts?|notebooks?|examples?|tests?|images?|data|datasets?|shared|common|utils?|build|dist|node_modules|vendor|__pycache__|venv|models?|reports?|results?|outputs?|config|lib|include|public|resources?|templates?)', re.I)

def get(path):
    headers = {'User-Agent':'Usaidprogramz-resume'}
    if os.getenv('GH_TOKEN'):
        headers['Authorization'] = 'Bearer ' + os.environ['GH_TOKEN']
    with urlopen(Request('https://api.github.com/'+path, headers=headers), timeout=25) as response:
        result = json.load(response)
    if not isinstance(result, list):
        raise ValueError('Expected a GitHub list')
    return result

def clean(text):
    return ' '.join(''.join(ch for ch in text if not unicodedata.category(ch).startswith('C') or ch.isspace()).split())

def discover(fetch=get):
    candidates = {}
    page = 1
    while True:
        batch = fetch(f'users/{OWNER}/repos?per_page=100&page={page}')
        for r in batch:
            rid = r['id']
            if (rid in BASELINE or r['private'] or r['fork'] or r['owner']['login'].lower()!=OWNER.lower()
                    or {'portfolio-hide','resume-hide'}.intersection(r.get('topics',[]))):
                continue
            name = quote(r['name'],safe='')
            url = BASE+'/'+name
            if rid not in COLLECTIONS:
                tech = ' · '.join(filter(None,[r.get('language'), *r.get('topics',[])[:3]]))
                title = r['name'] + ('  |  '+tech if tech else '')
                desc = clean(r.get('description') or '') or 'View project files on GitHub.'
                candidates[url] = (r['created_at'],title,desc)
                continue
            root = fetch(f'repos/{OWNER}/{name}/contents')
            if len(root)>=1000:
                raise ValueError('Incomplete collection')
            for f in root:
                folder = f['name']
                if f['type']!='dir' or folder in COLLECTIONS[rid] or SUPPORT.fullmatch(folder):
                    continue
                target = url+'/tree/'+quote(r['default_branch'])+'/'+quote(folder,safe='')
                query = urlencode({'path':folder,'per_page':1})
                history = fetch(f'repos/{OWNER}/{name}/commits?'+query)
                stamp = history[0]['commit']['committer']['date']
                candidates[target] = (stamp,folder.replace('_',' '),'Project in my '+r['name'].replace('-',' ').replace('_',' ')+' collection on GitHub.')
        if len(batch)<100:
            break
        page += 1
    ranked = sorted(candidates,key=lambda u:(datetime.fromisoformat(candidates[u][0].replace('Z','+00:00')),u),reverse=True)
    return [(*candidates[url][1:],url) for url in ranked[:2]]

def setup():
    root = Path(os.environ.get('LATO_DIR','/usr/share/fonts/truetype/lato'))
    for code,filename in [('L','Lato-Regular.ttf'),('B','Lato-Bold.ttf')]:
        fonts.registerFont(TTFont(code,str(root/filename)))

def fit(s,font,size,width):
    chars = fonts.getFont(font).face.charWidths
    s = ''.join(ch for ch in clean(s) if ord(ch) in chars).strip()
    if fonts.stringWidth(s,font,size)<=width:
        return s
    while s and fonts.stringWidth(s+'…',font,size)>width:
        s=s[:-1]
    return s.rstrip()+'…'

def build(new, output=PDF):
    setup()
    navy,teal,body='#102940','#006960','#293D4D'
    c=Canvas(str(output),pagesize=(595,842),invariant=1)
    c.setTitle('Muhammad Usaid | Junior Data Analyst')
    c.setAuthor('Muhammad Usaid')
    def text(x,y,s,n='L',z=10.6,col=body,url=None):
        w=fonts.stringWidth(s,n,z)
        if x+w>557 or y<36:
            raise ValueError('Text outside printable area: '+s)
        c.setFont(n,z)
        c.setFillColor(col)
        c.drawString(x,y,s)
        if url:
            c.linkURL(url,(x,y-3,x+w,y+z))
    def section(s):
        nonlocal y
        y-=14
        text(40,y,s,'B',11,teal)
        c.setStrokeColor('#B4CFD0')
        c.line(40,y-6,555,y-6)
        y-=23
    def title(s,date='',url=None):
        nonlocal y
        width=fonts.stringWidth(date,'B',10)
        text(40,y,fit(s,'B',11.5,510-width),'B',11.5,navy,url)
        if date:
            text(555-width,y,date,'B',10,teal)
        y-=16
    def para(s,bullet=False):
        nonlocal y
        if bullet:
            text(41,y,'•','B',10,teal)
        for line in simpleSplit(s,'L',10.6,501 if bullet else 514):
            text(53 if bullet else 40,y,line)
            y-=14
        y-=4
    c.setFillColor(teal)
    c.rect(40,810,46,4,fill=1,stroke=0)
    text(40,775,'Muhammad Usaid','B',29,navy)
    text(40,752,'Junior Data Analyst','B',15,teal)
    text(40,731,'Pakistan    •    +92 315 9118461    •    usaidmuhammaad@gmail.com',url='mailto:usaidmuhammaad@gmail.com')
    for x,s,u in [(40,'LinkedIn','https://www.linkedin.com/in/muhammad-usaid-analyst/'),(105,'GitHub',BASE),(162,'Portfolio',SITE),(226,'All projects',SITE+'#work')]:
        text(x,714,s,'B',10.6,teal,u)
    y=689
    para('Final-year computer science student with experience building sales and inventory reports for clients. Uses SQL, Python and Power BI to clean transaction data, investigate purchasing patterns and track business performance.')
    section('EXPERIENCE')
    title('Data Science Intern  |  DecodeLabs','2026')
    para('Cleaned 1,200 retail orders in Python, handled missing values and outliers, and added seven features. Checked the output against an expected schema before modeling.',True)
    para('Compared logistic regression and random forest on imbalanced order data. Evaluated recall and precision using returns and cancellations as proxy labels for potential fraud.',True)
    title('Freelance Data Analyst & WordPress Developer  |  Tech Creator','2024 – Present')
    para('Built Excel and Power BI reports from MySQL records to track sales and inventory. Used Google Analytics to examine website traffic and Python scripts to automate data entry.',True)
    title('Junior Web Developer  |  Self-employed, part-time','2023 – 2024')
    para('Built React interfaces, connected REST APIs and developed PHP plugins to display MySQL records.',True)
    section('SELECTED PROJECTS')
    title('Retail Customer Segmentation  |  Python, PCA, K-means',url=BASE+'/DecodeLabs-Internship/tree/main/DecodeLabs_Project_3_Customer_Segmentation')
    para('Analyzed 1,189 customers. Revised the model after repeat orders dominated the initial clusters. Identified two spending profiles and found similar coupon use across both groups.')
    title('E-commerce Sales Dashboard  |  MySQL, pandas, Power BI')
    para('Prepared transaction data with pandas and wrote DAX measures to show total revenue and month-over-month growth in a Power BI dashboard.')
    defaults=[
        ('FitVision-AI  |  Team final-year project, OpenCV, MediaPipe','Helped build a webcam prototype that uses joint angles to count curls, squats and push-ups. Automated checks cover the counting logic. Live camera evaluation is pending.',BASE+'/FitVision-AI'),
        ('Linear Regression from Scratch  |  NumPy','Implemented feature scaling and gradient descent without a machine learning framework. Achieved an R² of 0.9861 and a mean absolute error of 4.26 on a synthetic test set.',BASE+'/Data-Science-Projects/tree/main/NumPy%20Linear%20Regression%20project')]
    for heading,desc,url in (new+defaults)[:2]:
        title(heading,url=url)
        lines=simpleSplit(clean(desc),'L',10.6,510)
        if not lines:
            lines=['View source on GitHub.']
        for line in [lines[0]]+([' '.join(lines[1:])] if len(lines)>1 else []):
            text(40,y,fit(line,'L',10.6,510))
            y-=14
        y-=4
    section('TECHNICAL SKILLS')
    para('Data analysis and reporting  |  SQL, Python, pandas, NumPy, Excel, Power BI, DAX, Matplotlib, Seaborn')
    para('Databases and development  |  MySQL, PostgreSQL, SQLite, scikit-learn, Jupyter, Git')
    section('EDUCATION')
    title('BS Computer Science  |  University of Swabi','Expected June 2027')
    para('Coursework includes probability and statistics, linear algebra, database systems and artificial intelligence.')
    c.save()

if __name__=='__main__':
    build(discover())
