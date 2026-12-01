# Client deck (Yael, 2026-11-30): the interface flow on the Tamooz template, as an editable .pptx.
# Layout is designed in a 1920 x 1080 px grid; 1 px = 6350 EMU on the 13.33 x 7.5 in slide; 1 px of text = 0.5 pt.
import copy, json, os, re, subprocess
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from lxml import etree

H = os.path.dirname(os.path.abspath(__file__))
SP = os.path.dirname(H)
APP = '/mnt/project-files/5-step-system/app/'
OUT = '/mnt/project-files/5-step-system/exports/ZO-5-Step-Challenge-interface-flow.pptx'
TPL = H + '/t.pptx'
P = lambda v: Emu(int(round(v * 6350)))
# Yael, 2026-11-30: no orange on anything about ZO; ZO content follows the ZO palette. Orange (TAM) only for Tamooz chrome.
BLACK, NAVY, ACC, GREY, CARD, LINE, WHITE = '151515', '002C8E', '002C8E', '6B6B6B', 'F3F2EF', 'E3E3E3', 'FFFFFF'
TAM, ZDK, GREEN = 'E97132', '000B41', '16A34A'
# Font (Yael: not the template's Aptos; clear and professional, with light/medium/bold used well): Inter, the agreed ZO web fallback.
FONT = {'light': 'Inter Light', 'regular': 'Inter', 'medium': 'Inter Medium', 'semibold': 'Inter SemiBold'}
VERSION = 'BUILD v0.97 · 1 DECEMBER 2026'

prs = Presentation(TPL)
# keep the slide number placeholder of the template's content slide, then remove the 6 sample slides
SLDNUM = [b for b in re.findall(r'<p:sp>.*?</p:sp>', open(H + '/x/ppt/slides/slide5.xml').read(), re.S) if 'Slide Number' in b][0]
sldIdLst = prs.slides._sldIdLst
for sid in list(sldIdLst):
    prs.part.drop_rel(sid.rId); sldIdLst.remove(sid)
L = {l.name: l for l in prs.slide_layouts}
LBLANK, LTITLE, LDIV, LCONTENT = L['1_Blank'], L['2_Presentation name slide'], L['MAIN Devider'], L['Title+3 Subtutle+3 content']

def rgb(h): return RGBColor.from_string(h)

def tb(s, x, y, w, h, paras, size=25, color=BLACK, bold=False, align='l', anchor='t', spacing=None, caps=False, ls=1.15, weight=None):
    """paras: str, or list of paragraphs; each paragraph a str or a list of (text, {opts}) runs."""
    box = s.shapes.add_textbox(P(x), P(y), P(w), P(h)); tf = box.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
    if isinstance(paras, str): paras = [paras]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = {'l': PP_ALIGN.LEFT, 'c': PP_ALIGN.CENTER, 'r': PP_ALIGN.RIGHT}[align]
        p.line_spacing = ls
        runs = [(para, {})] if isinstance(para, str) else para
        for text, o in runs:
            r = p.add_run(); r.text = text.upper() if (o.get('caps', caps)) else text
            f = r.font; f.size = Pt(o.get('size', size) / 2); f.bold = False
            wt = o.get('weight', weight) or ('semibold' if o.get('bold', bold) else ('medium' if o.get('spacing', spacing) is not None else 'regular'))
            f.name = FONT[wt]
            f.color.rgb = rgb(o.get('color', color))
            sp = o.get('spacing', spacing)
            if sp is not None: r._r.get_or_add_rPr().set('spc', str(int(sp * 100)))
    return box

def rect(s, x, y, w, h, fill=CARD, line=None, radius=22, lw=2):
    shp = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE, P(x), P(y), P(w), P(h))
    if radius: shp.adjustments[0] = min(0.5, radius / min(w, h))
    if fill: shp.fill.solid(); shp.fill.fore_color.rgb = rgb(fill)
    else: shp.fill.background()
    if line: shp.line.color.rgb = rgb(line); shp.line.width = P(lw)
    else: shp.line.fill.background()
    shp.shadow.inherit = False
    shp.text_frame.text = ''
    return shp

def pic(s, path, x, y, h=None, w=None, border=None):
    pc = s.shapes.add_picture(path, P(x), P(y), height=P(h) if h else None, width=P(w) if w else None)
    if border: pc.line.color.rgb = rgb(border); pc.line.width = P(2)
    return pc

def clear_placeholders(s, keep=()):
    for ph in list(s.placeholders):
        if ph.placeholder_format.idx not in keep: ph._element.getparent().remove(ph._element)

def slide_number(s):
    s.shapes._spTree.append(etree.fromstring(SLDNUM.replace('<p:sp>', '<p:sp xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">', 1)))

NAV = ['Overview', 'Screensaver', 'Registration', 'The 5 challenges', 'Results', 'Safeguards']
def nav(s, active):
    # Top-right section tabs, like the template's content slides (accent text, the current one underlined).
    x = 1840
    for name in reversed(NAV):
        w = 22 + len(name) * 9.6
        x -= w
        on = name == active
        tb(s, x, 30, w, 24, name, size=16, color=BLACK if on else TAM, align='c', weight='regular')
        if on:
            ln = s.shapes.add_connector(1, P(x + 6), P(60), P(x + w - 6), P(60)); ln.line.color.rgb = rgb(BLACK); ln.line.width = P(1.5)
        x -= 18

def wip(s, x=120, y=1012):
    rect(s, x, y + 2, 300, 30, fill=GREEN, radius=6)
    t = tb(s, x, y + 2, 300, 30, 'WIP · DESIGN IN PROGRESS', size=15, color=WHITE, spacing=1.5, anchor='m', align='c')

def content(section, eyebrow, title, highlight=''):
    s = prs.slides.add_slide(LCONTENT)
    clear_placeholders(s, keep=(0,))
    t = s.shapes.title; tf = t.text_frame; tf.text = ''
    p = tf.paragraphs[0]
    r = p.add_run(); r.text = title; r.font.size = Pt(27); r.font.name = FONT['light']
    if highlight:
        r2 = p.add_run(); r2.text = ' ' + highlight; r2.font.color.rgb = rgb(NAVY); r2.font.size = Pt(27); r2.font.name = FONT['light']
    t.left, t.top, t.width, t.height = P(120), P(150), P(1680), P(90)
    tb(s, 120, 112, 1200, 30, eyebrow, size=18, color=ACC, spacing=2, caps=True)
    # plain white page (Yael: the orange gradient is distracting), then the template's footer redrawn on top
    bg = rect(s, 0, 0, 1920, 1080, fill=WHITE, radius=0); tree = s.shapes._spTree; tree.remove(bg._element); tree.insert(2, bg._element)
    pic(s, IMG + 't-icon.png', 82, 1012, h=32)
    tb(s, 1420, 1012, 330, 32, '© All rights reserved 2026', size=15, color=TAM, align='r', anchor='m', weight='regular')
    nav(s, section); slide_number(s); wip(s, x=140)
    return s

def divider(num, title, sub):
    # Style of the template's sub divider (Yael, 2026-11-30): bold 2-line title, orange caps subheader,
    # a huge number with a soft orange gradient. The template bakes "01" into its picture, so the number is live text here.
    s = prs.slides.add_slide(LDIV)
    clear_placeholders(s, keep=(0,))
    t = s.shapes.title; t.left, t.top, t.width, t.height = P(98), P(360), P(900), P(300)
    tf = t.text_frame; tf.text = ''; tf.vertical_anchor = MSO_ANCHOR.BOTTOM
    r = tf.paragraphs[0].add_run(); r.text = title; r.font.name = FONT['semibold']; r.font.size = Pt(48); r.font.bold = False; r.font.color.rgb = rgb(BLACK)
    tf.paragraphs[0].line_spacing = 0.95
    tb(s, 102, 690, 1000, 50, sub, size=30, color=TAM, spacing=1.5, caps=True, weight='regular')
    n = tb(s, 880, 170, 980, 860, num, size=860, color=TAM, align='r', anchor='m', ls=0.8, weight='regular'); n.text_frame.word_wrap = False
    rp = n.text_frame.paragraphs[0].runs[0]._r.get_or_add_rPr()
    A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
    old = rp.find(A + 'solidFill'); idx = list(rp).index(old); rp.remove(old)
    grad = etree.fromstring('<a:gradFill xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" rotWithShape="1"><a:gsLst>'
        '<a:gs pos="0"><a:srgbClr val="FBE3D6"><a:alpha val="55000"/></a:srgbClr></a:gs>'
        '<a:gs pos="55000"><a:srgbClr val="F8C3A5"><a:alpha val="55000"/></a:srgbClr></a:gs>'
        '<a:gs pos="100000"><a:srgbClr val="F2763A"><a:alpha val="70000"/></a:srgbClr></a:gs>'
        '</a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>')
    rp.insert(idx, grad)
    return s

def splash():
    s = prs.slides.add_slide(LBLANK)
    clear_placeholders(s)
    pic(s, IMG + 'splash-bg.jpg', 0, 0, h=1080, w=1920)
    pic(s, H + '/x/ppt/media/image10.png', 3.86 * 144, 3.3 * 144, w=5.62 * 144)
    return s

IMG = H + '/img/'
def screen(s, f, x, y, h, cap='', sub=''):
    w = h * 9 / 16
    pic(s, IMG + f.replace('.png', '.jpg'), x, y, h=h, border=LINE)
    if cap: tb(s, x - 40, y + h + 14, w + 80, 30, cap, size=22, bold=True, align='c')
    if sub: tb(s, x - 40, y + h + 46, w + 80, 28, sub, size=18, color=GREY, align='c')
    return w

def arrow(s, x, y): tb(s, x, y, 50, 60, '→', size=28, color=ACC, align='c', anchor='m', weight='light')

def row(s, items, h, y, gap=40, x0=None, x1=1800):
    w = h * 9 / 16; total = len(items) * w + (len(items) - 1) * gap
    x = (x0 if x0 is not None else (1920 - total) / 2)
    for it in items: screen(s, it[0], x, y, h, *it[1:]); x += w + gap

# ---------- content (same story as the PDF, 2026-11-29/30) ----------
vmctx = json.loads(subprocess.check_output(['node', '-e', "const vm=require('vm'),fs=require('fs');const c={window:{}};vm.runInNewContext(fs.readFileSync('" + APP + "content.js','utf8'),c);console.log(JSON.stringify(c.window.ZO_CONTENT.steps))"]))
ST = vmctx

splash()

# Title slide (template: congress + year, client logo, subtitle)
s = prs.slides.add_slide(LTITLE)
for ph in list(s.placeholders):
    i = ph.placeholder_format.idx
    if i == 0: ph.text = 'IMCAS Paris 2027'; ph.text_frame.paragraphs[0].runs[0].font.name = FONT['light']
    elif i == 1: ph.text = 'ZO 5 Step Challenge · Interface flow, screen by screen'; ph.text_frame.paragraphs[0].runs[0].font.name = FONT['regular']
    elif i == 10: ph._element.getparent().remove(ph._element)
pic(s, IMG + 'zo-logo.png', (1920 - 380) / 2, 250, w=380)
tb(s, 160, 870, 1600, 36, 'WORK IN PROGRESS · THE DESIGN IS NOT FINAL · ' + VERSION, size=20, color=GREEN, spacing=2, align='c')

# Overview
s = content('Overview', 'The experience at a glance', 'One player, five challenges,', 'about three minutes')
rect(s, 120, 270, 1680, 70, fill='EAF7EE', radius=10)
tb(s, 150, 270, 1640, 70, 'The screens in this document come from the working prototype. The design is still a work in progress: visuals, copy and product images will change before the final version.', size=22, anchor='m')
flow = [('01', 'Screensaver', 'The hook. A tap anywhere starts.'), ('02', 'Registration', 'Name, email, country, consent.'),
        ('03 · ×5', 'The 5 challenges', 'Instruction → 20 s game → summary, one per step of the ZO protocol.'),
        ('04', 'Results', 'Score, rank and today’s top 3.'), ('↺', 'Back to start', 'After 10 s or a tap.')]
x = 120; ws = [270, 270, 380, 270, 270]
for (k, h3, t), w in zip(flow, ws):
    hl = h3 == 'The 5 challenges'
    rect(s, x, 390, w, 250, fill=NAVY if hl else CARD)
    tb(s, x + 28, 418, w - 56, 30, k, size=20, color=WHITE if hl else ACC, spacing=2)
    tb(s, x + 28, 458, w - 56, 44, h3, size=30, bold=True, color=WHITE if hl else BLACK)
    tb(s, x + 28, 510, w - 56, 120, t, size=22, color=WHITE if hl else GREY)
    if w != ws[-1] or h3 != 'Back to start': arrow(s, x + w + 2, 485)
    x += w + 55
for i, (k, t) in enumerate([('FOR WHO', 'Physicians and HCPs at the booth, playing alone, without a rep.'),
                            ('THE SCREEN', 'Vertical 55″ 4K touchscreen, offline, English only, no sound.'),
                            ('THE GOAL', 'Learn the 5-Step ZO Skin Protocol by playing, and qualify a lead.')]):
    x = 120 + i * 576
    rect(s, x, 690, 528, 200, fill=WHITE, line=LINE)
    tb(s, x + 34, 718, 460, 30, k, size=20, color=ACC, spacing=2)
    tb(s, x + 34, 758, 460, 120, t, size=24)

# 01 Screensaver
divider('01', 'Screensaver', 'A 20-second loop with the hook')
s = content('Screensaver', '01 · Screensaver', 'Five frames,', '4 seconds each, looping')
row(s, [('ss1.png', '1 · The challenge'), ('ss2.png', '2 · The protocol'), ('ss3.png', '3 · The timer'), ('ss4.png', '4 · Today’s top 3', 'Live leaderboard'), ('ss5.png', '5 · The prize')], 560, 290)

# 02 Registration
divider('02', 'Registration', 'One short form, then play')
s = content('Registration', '02 · Registration', 'Four fields,', 'a large on-screen keyboard')
row(s, [('06.png', 'Empty form', 'START stays dimmed until valid'), ('07.png', 'Typing', 'Full name and email'), ('08.png', 'Country', 'A dropdown opens under the box'), ('09.png', 'Typing filters', 'Tap a country to pick it'), ('10.png', 'Ready', 'Consent ticked, START')], 560, 290)

# 03 The 5 challenges
divider('03', 'The 5\nchallenges', 'One mini-game per protocol step')
s = content('The 5 challenges', '03 · How each step works', 'The same three screens,', 'five times')
loop = [('1 · PLAYER-PACED', 'Instruction', 'The goal in a few words, an animated gesture hint, and START.'),
        ('2 · 20 SECONDS', 'Mini-game', 'A 3-2-1 countdown, then the game. The START button becomes the timer bar.'),
        ('3 · 8 SECONDS', 'Summary', 'Points earned and the step’s ZO products, so the learning lands right after playing.')]
for i, (k, h3, t) in enumerate(loop):
    x = 120 + i * 580; hl = i == 1
    rect(s, x, 290, 500, 280, fill=NAVY if hl else CARD)
    tb(s, x + 36, 324, 430, 30, k, size=20, color=WHITE if hl else ACC, spacing=2)
    tb(s, x + 36, 366, 430, 44, h3, size=32, bold=True, color=WHITE if hl else BLACK)
    tb(s, x + 36, 420, 430, 140, t, size=24, color=WHITE if hl else GREY)
    if i < 2: arrow(s, x + 515, 405)
for i, (n, nm, g) in enumerate([('1', 'GSR', 'Catch game'), ('2', 'Strength', 'Apply the cream'), ('3', 'Correct', 'Find the match'), ('4', 'Protect', 'Skip and catch'), ('5', 'Optimize', 'Shadow match')]):
    x = 120 + i * 344
    ln = s.shapes.add_connector(1, P(x), P(650), P(x + 310), P(650)); ln.line.color.rgb = rgb(ACC); ln.line.width = P(3)
    tb(s, x, 672, 310, 30, n, size=22, color=ACC)
    tb(s, x, 706, 310, 50, nm, size=36)
    tb(s, x, 760, 310, 30, g, size=22, color=GREY)

def step(num, name, full, game, text, files):
    s = content('The 5 challenges', '03 · Step %d of 5' % num, name + ' ·', full)
    tb(s, 120, 400, 430, 30, 'THE GAME', size=20, color=ACC, spacing=2)
    tb(s, 120, 440, 430, 44, game, size=30, bold=True)
    tb(s, 120, 494, 430, 400, text, size=24, color='2B2B2B')
    h = 600; w = h * 9 / 16; x = 640; y = 270
    for i, (f, cap) in enumerate(zip(files, ['Instruction', 'In action', 'Summary'])):
        screen(s, f, x, y, h, cap)
        if i < 2: arrow(s, x + w + 15, y + h / 2 - 30)
        x += w + 80

def prodslide(num, title, hl, items, note, cols, img_h, extra=None):
    s = content('The 5 challenges', '03 · Step %d of 5 · Products in this game' % num, title, hl)
    gap = 24; cw = (1680 - (cols - 1) * gap) / cols
    rows = (len(items) + cols - 1) // cols
    ch = img_h + 130
    y0 = 290
    for i, (name, img, tag) in enumerate(items):
        x = 120 + (i % cols) * (cw + gap); y = y0 + (i // cols) * (ch + gap)
        rect(s, x, y, cw, ch, fill=WHITE, line=LINE, radius=18)
        path = APP + img if img else None
        if path and os.path.exists(path):
            from PIL import Image
            im = Image.open(path); iw, ih = im.size
            h = img_h; w = h * iw / ih
            if w > cw - 36: w = cw - 36; h = w * ih / iw
            pic(s, path, x + (cw - w) / 2, y + 18 + (img_h - h) / 2, h=h, w=w)
        tb(s, x + 12, y + img_h + 32, cw - 24, 56, name, size=21, bold=True, align='c', anchor='t')
        tb(s, x + 12, y + img_h + 92, cw - 24, 26, tag, size=16, color=ACC, spacing=1.5, align='c', caps=True)
    yb = y0 + rows * (ch + gap)
    if extra: extra(s, yb); yb += 80
    if note: tb(s, 120, yb + 6, 1680, 70, note, size=21, color=GREY)

g1 = ST[0]; catT = [r['title'] for r in g1['reveal']]
step(1, 'GSR', 'Get Skin Ready', 'Catch game', 'Products fall; the player drags the ZO pouch to catch those of the current category: cleanse, then exfoliate, then tone. The summary shows the products of each category.', ['11.png', '13b.png', '15.png'])
prodslide(1, 'GSR:', '9 products in 3 categories', [(p['name'], p.get('img'), catT[ci]) for ci, cat in enumerate(g1['products']) for p in cat],
          'The player catches the products of the current category: Cleanse, then Exfoliate, then Tone. Products of the other categories also fall, as distractors.', 5, 150)
step(2, 'Strength', 'Improve skin function', 'Apply the cream', 'The player drags a Strength product onto a close-up of the skin and spreads it, revealing healthier skin. Goal: reach 100% coverage before time runs out.', ['17.png', '19.png', '21.png'])
prodslide(2, 'Strength:', 'the 2 products to apply', [(p['name'], p.get('img'), 'Strength') for p in ST[1]['products']], 'The player picks either product; both count the same.', 4, 300)
step(3, 'Correct', 'Targeted repair', 'Find the match', 'Concern cards and product cards face up: tap a concern, then its ZO product. The summary lists each of the 6 concerns with its product.', ['23.png', '25.png', '27.png'])
prodslide(3, 'Correct:', '6 concerns, each with its product', [(p['product'], p.get('img'), p['concern']) for p in ST[2]['pairs']], 'Each tile shows the concern (in blue) and the ZO product it is matched with. Please confirm each match.', 4, 150)
step(4, 'Protect', 'Sun and light protection', 'Skip and catch', 'Three lanes run towards the player: swipe to dodge the solar threats (UVB, UVA, IR-A, HEV) and catch the ZO Protect products.', ['29.png', '31.png', '33.png'])
def threats(s, y):
    tb(s, 120, y + 18, 300, 40, 'THREATS TO DODGE', size=20, color=ACC, spacing=2, anchor='m')
    for i, t in enumerate(['UVB', 'UVA', 'IR-A', 'HEV']):
        r = rect(s, 420 + i * 140, y + 14, 120, 48, fill=ZDK, radius=24)
        tb(s, 420 + i * 140, y + 14, 120, 48, t, size=22, color=WHITE, align='c', anchor='m')
prodslide(4, 'Protect:', '5 products to catch, 4 threats to dodge', [(p['name'], p.get('img'), 'Catch') for p in ST[3]['products']],
          'The 3 upcoming launches (Gel Sunscreen SPF 50, Sheer Fluid Tint SPF 45, Daily Mineral Shade SPF 45) are not in the game yet.', 5, 260, extra=threats)
step(5, 'Optimize', 'Add-on care', 'Shadow match', 'The Optimize range photo shows the 4 products as shadows. The player drags each product onto its shadow; a correct match reveals the real product, and the full photo completes the range.', ['35.png', '37.png', '39.png'])
prodslide(5, 'Optimize:', 'the 4 products to match', [(p['name'], p.get('img'), 'Optimize') for p in ST[4]['products']], 'The poster is the Optimize range photo: the 4 products start as black shadows and each correct match reveals the real product.', 4, 300)

# 04 Results
divider('04', 'Results', 'Score, rank and today’s top 3')
s = content('Results', '04 · Results and leaderboard', 'Score, rank and today’s top 3', 'on one screen')
tb(s, 120, 330, 640, 30, 'ON SCREEN', size=20, color=ACC, spacing=2)
tb(s, 120, 372, 640, 300, ['•  Total points, counting up', '•  The player’s rank today', '•  Podium with the top 3', '•  The rows around the player, theirs highlighted', '•  “Come back later to see if you’re one of today’s winners!”'], size=24, ls=1.4)
tb(s, 120, 700, 640, 100, 'Names show as first name + last initial; emails are never shown. After 10 s or a tap: back to the screensaver.', size=21, color=GREY)
screen(s, '41.png', 1100, 270, 640)

# 05 Safeguards
divider('05', 'Built-in\nsafeguards', 'Inactivity and exit')
s = content('Safeguards', '05 · Inactivity and exit', 'No player left stuck', 'on a screen')
tb(s, 120, 330, 560, 30, 'INACTIVITY', size=20, color=ACC, spacing=2)
tb(s, 120, 370, 560, 200, 'No touch for 30 s on the form or an instruction: “Still there?” counts down 10 s. A tap anywhere continues; otherwise the app restarts.', size=24)
tb(s, 120, 590, 560, 30, 'EXIT', size=20, color=ACC, spacing=2)
tb(s, 120, 630, 560, 120, 'An Exit button on every screen asks for confirmation before quitting.', size=24)
screen(s, '42.png', 880, 270, 620, 'Still there?')
screen(s, '43.png', 1320, 270, 620, 'Exit confirmation')

# Next steps
s = content('Overview', 'Next steps', 'What we need from ZO', 'to finalise')
for i, (k, items) in enumerate([('CONTENT AND ASSETS', ['HD packshots for games 1, 3 and 4', 'Brand font files: ZOSkinSans and Schengen A']),
                                ('TO CONFIRM', ['Consent wording, data retention and markets', 'Country list and per-market disclaimers', 'Prize, how winners are told, and when the leaderboard resets', 'Validation of the concern-to-product matches'])]):
    x = 120 + i * 864
    rect(s, x, 290, 816, 420, fill=WHITE, line=LINE)
    tb(s, x + 40, 326, 740, 30, k, size=20, color=ACC, spacing=2)
    tb(s, x + 40, 372, 740, 320, ['•  ' + t for t in items], size=25, ls=1.45)

splash()
prs.save(OUT)
print('saved', OUT, len(prs.slides))
