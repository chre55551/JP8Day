#!/usr/bin/env python3
"""產生手繪風插圖：每天「最後一站：便利商店＋超市」的夜景（images/stops/night-MMDD.svg），和機場（images/stops/air-*.svg）。

每天畫當天實際會去的店（Life、LAWSON、唐吉訶德），用各家招牌的顏色和店名；
不複製真的商標和吉祥物。每天再加一個不同的小元素（月亮、跨年煙火、門松……）。
執行：python3 docs/make-night.py；畫完記得把新檔加進 sw.js 的 FILES、js/data/photos.js 的 PHOTOS。
"""
import pathlib, random

OUT = pathlib.Path(__file__).resolve().parent.parent / "images" / "stops"
INK = "#3E3A39"
FONT = "'Hiragino Maru Gothic ProN','Hiragino Sans','Noto Sans JP',sans-serif"

# 店家：招牌底色、字色、店名、遮雨棚兩色、櫥窗小圖
STORES = {
    "life":   dict(sign="#FFFFFF", text="#E8381B", name="ライフ", stripe=("#3AA845", "#FFFFFF"), mark="clover"),
    "lawson": dict(sign="#2A64B4", text="#FFFFFF", name="LAWSON", stripe=("#2A64B4", "#FFFFFF"), mark="milk"),
    "donki":  dict(sign="#FFE14A", text="#D9261C", name="ドンキ", stripe=("#D9261C", "#FFE14A"), mark="star"),
}


def mark(kind, x, y):
    """招牌旁邊的小圖：四葉草、牛奶瓶、星星（都是自己畫的通用圖形）。"""
    if kind == "clover":
        return "".join(f'<circle cx="{x+dx}" cy="{y+dy}" r="5" fill="#3AA845"/>' for dx, dy in ((0, -5), (5, 0), (0, 5), (-5, 0))) + \
            f'<circle cx="{x}" cy="{y}" r="2.6" fill="#F39800"/>'
    if kind == "milk":
        return (f'<path d="M{x-5} {y-9} h10 v3 l3 4 v11 a2 2 0 0 1 -2 2 h-12 a2 2 0 0 1 -2 -2 v-11 l3 -4z" fill="#FFFFFF"/>'
                f'<rect x="{x-6}" y="{y+1}" width="12" height="4" fill="#2A64B4"/>')
    return f'<path d="M{x} {y-9} l2.6 6 6.4 .5 -4.9 4.2 1.5 6.3 -5.6 -3.4 -5.6 3.4 1.5 -6.3 -4.9 -4.2 6.4 -.5z" fill="#D9261C"/>'


def store(key, x, w=170):
    s = STORES[key]
    top, ground = 92, 214
    a, b = s["stripe"]
    stripes = "".join(f'<rect x="{x + i * w / 8:.1f}" y="{top+40}" width="{w/8:.1f}" height="14" fill="{a if i % 2 == 0 else b}"/>' for i in range(8))
    scallop = "".join(f'<circle cx="{x + (i + .5) * w / 8:.1f}" cy="{top+54}" r="{w/16:.1f}" fill="{a if i % 2 == 0 else b}" stroke="{INK}" stroke-width="2"/>' for i in range(8))
    win_w = w * 0.58
    goods = "".join(
        f'<rect x="{x+14+c*(win_w-8)/6:.1f}" y="{top+80+r*17}" width="{(win_w-8)/6-4:.1f}" height="10" rx="3" fill="{["#F6A5A5","#F6D27A","#9FD3A8","#A9C8F0","#F3B67A","#C9B3E8"][(c+r*2) % 6]}"/>'
        for r in range(2) for c in range(6))
    return f'''<g>
  <rect x="{x}" y="{top}" width="{w}" height="{ground-top}" rx="8" fill="#FFF7E6" stroke="{INK}" stroke-width="3"/>
  <rect x="{x+8}" y="{top+8}" width="{w-16}" height="30" rx="6" fill="{s['sign']}" stroke="{INK}" stroke-width="2.5"/>
  {mark(s['mark'], x+28, top+23)}
  <text x="{x + w/2 + 10}" y="{top+30}" font-family="{FONT}" font-size="{19 if len(s['name']) > 4 else 21}" font-weight="700" fill="{s['text']}" text-anchor="middle" letter-spacing="1">{s['name']}</text>
  {stripes}{scallop}
  <rect x="{x+10}" y="{top+70}" width="{win_w}" height="{ground-top-80}" rx="5" fill="#FFE9A8" stroke="{INK}" stroke-width="2.5"/>
  {goods}
  <rect x="{x+w*0.68}" y="{top+70}" width="{w*0.24}" height="{ground-top-70}" rx="4" fill="#FFD36E" stroke="{INK}" stroke-width="2.5"/>
  <line x1="{x+w*0.80}" y1="{top+72}" x2="{x+w*0.80}" y2="{ground}" stroke="{INK}" stroke-width="2"/>
</g>'''


def buddies(x, y, extra=""):
    """兩個圓滾滾的小人，提著購物袋。"""
    def one(cx, color, flip):
        bag_x = cx + (14 if flip else -26)
        return (f'<rect x="{bag_x}" y="{y+10}" width="12" height="14" rx="2" fill="#FFFFFF" stroke="{INK}" stroke-width="2"/>'
                f'<path d="M{bag_x+3} {y+10} q3 -6 6 0" fill="none" stroke="{INK}" stroke-width="2"/>'
                f'<rect x="{cx-10}" y="{y}" width="20" height="26" rx="10" fill="{color}" stroke="{INK}" stroke-width="2.5"/>'
                f'<circle cx="{cx}" cy="{y-10}" r="12" fill="#FFE3C7" stroke="{INK}" stroke-width="2.5"/>'
                f'<circle cx="{cx-4}" cy="{y-11}" r="1.6" fill="{INK}"/><circle cx="{cx+4}" cy="{y-11}" r="1.6" fill="{INK}"/>'
                f'<path d="M{cx-3} {y-6} q3 2.5 6 0" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>'
                f'<circle cx="{cx-8}" cy="{y-7}" r="2.2" fill="#F6A5A5" opacity=".8"/><circle cx="{cx+8}" cy="{y-7}" r="2.2" fill="#F6A5A5" opacity=".8"/>')
    return f'<g transform="translate({x} {y}) scale(1.45) translate({-x} {-y-8})">{one(x, "#E07A5F", False)}{one(x+34, "#81B29A", True)}{extra}</g>'


def sky(seed, top, bottom, moon="crescent"):
    rnd = random.Random(seed)
    stars = "".join(f'<circle cx="{rnd.randint(8, 632)}" cy="{rnd.randint(8, 80)}" r="{rnd.choice((1, 1.4, 2))}" fill="#FFF6D5" opacity="{rnd.choice((.6, .8, 1))}"/>' for _ in range(26))
    m = ('<circle cx="500" cy="40" r="22" fill="#FFF1B8"/><circle cx="510" cy="34" r="20" fill="{}"/>'.format(top) if moon == "crescent"
         else '<circle cx="500" cy="40" r="22" fill="#FFF1B8"/><circle cx="493" cy="36" r="3" fill="#F2DD8E"/><circle cx="506" cy="46" r="4" fill="#F2DD8E"/>' if moon == "full" else "")
    return f'''<defs><linearGradient id="sky{seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>
<rect width="640" height="256" fill="url(#sky{seed})"/>{stars}{m}'''


def ground():
    return f'<rect y="214" width="640" height="42" fill="#5B5653"/><rect y="214" width="640" height="5" fill="{INK}"/>' + \
        "".join(f'<rect x="{x}" y="236" width="34" height="5" rx="2" fill="#F6D27A" opacity=".75"/>' for x in range(14, 640, 70))


def label(text):
    return (f'<g><rect x="14" y="12" width="{len(text)*15+22}" height="30" rx="15" fill="#FFF7E6" stroke="{INK}" stroke-width="2.5"/>'
            f'<text x="25" y="33" font-family="{FONT}" font-size="15" font-weight="700" fill="{INK}">{text}</text></g>')


def fireworks():
    out = ""
    for cx, cy, c in ((150, 50, "#F6A5A5"), (300, 36, "#F6D27A"), (440, 58, "#A9C8F0")):
        out += "".join(f'<line x1="{cx}" y1="{cy}" x2="{cx + 22*__import__("math").cos(i*0.785):.1f}" y2="{cy + 22*__import__("math").sin(i*0.785):.1f}" stroke="{c}" stroke-width="3" stroke-linecap="round"/>' for i in range(8))
        out += f'<circle cx="{cx}" cy="{cy}" r="4" fill="#FFFFFF"/>'
    return out


def kadomatsu(x):
    return (f'<g><path d="M{x} 214 l4 -60 M{x+10} 214 l0 -74 M{x+20} 214 l-4 -54" stroke="#3AA845" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M{x-8} 214 h36 l-4 -30 h-28z" fill="#C9A06A" stroke="{INK}" stroke-width="2.5"/>'
            f'<path d="M{x-6} 196 h32" stroke="#D9261C" stroke-width="4"/></g>')


def daruma(x, y):
    return (f'<g><ellipse cx="{x}" cy="{y}" rx="20" ry="22" fill="#D9261C" stroke="{INK}" stroke-width="2.5"/>'
            f'<ellipse cx="{x}" cy="{y-6}" rx="11" ry="10" fill="#FFE3C7"/>'
            f'<circle cx="{x-4}" cy="{y-7}" r="2" fill="{INK}"/><circle cx="{x+4}" cy="{y-7}" r="2" fill="{INK}"/>'
            f'<path d="M{x-8} {y+10} q8 6 16 0" fill="none" stroke="#F6D27A" stroke-width="3"/></g>')


def suitcase(x, y):
    return (f'<g><rect x="{x}" y="{y}" width="30" height="40" rx="6" fill="#A9C8F0" stroke="{INK}" stroke-width="2.5"/>'
            f'<path d="M{x+9} {y} v-8 h12 v8" fill="none" stroke="{INK}" stroke-width="2.5"/>'
            f'<line x1="{x+15}" y1="{y+4}" x2="{x+15}" y2="{y+36}" stroke="{INK}" stroke-width="2"/>'
            f'<circle cx="{x+7}" cy="{y+43}" r="3" fill="{INK}"/><circle cx="{x+23}" cy="{y+43}" r="3" fill="{INK}"/></g>')


def hotel():
    """右邊的飯店：亮著燈的窗、HOTEL 招牌，代表買完就回飯店。"""
    wins = "".join(f'<rect x="{x}" y="{y}" width="14" height="14" rx="2" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
                   for i, (x, y) in enumerate((x, y) for y in range(96, 200, 26) for x in (560, 584, 608))
                   for c in [("#FFE9A8" if (i * 7) % 5 else "#6B6680")])
    return (f'<g><rect x="550" y="62" width="82" height="152" rx="5" fill="#C9B8A6" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="562" y="70" width="58" height="18" rx="4" fill="#FFF7E6" stroke="{INK}" stroke-width="2"/>'
            f'<text x="591" y="84" font-family="{FONT}" font-size="12" font-weight="700" fill="{INK}" text-anchor="middle">HOTEL</text>'
            f'{wins}</g>')


def zzz():
    return f'<text x="470" y="128" font-family="{FONT}" font-size="20" font-weight="700" fill="#FFF6D5">z<tspan dy="-10" font-size="15">z</tspan><tspan dy="-8" font-size="11">z</tspan></text>'


def lanterns():
    return "".join(f'<g><line x1="{x}" y1="0" x2="{x}" y2="34" stroke="{INK}" stroke-width="2"/><ellipse cx="{x}" cy="50" rx="13" ry="17" fill="#F3B67A" stroke="{INK}" stroke-width="2.5"/><rect x="{x-7}" y="31" width="14" height="5" fill="{INK}"/><rect x="{x-7}" y="64" width="14" height="5" fill="{INK}"/></g>' for x in (180, 330, 460))


# 每天：哪幾家店、天空顏色、月亮、小元素、標籤
DAYS = {
    "1229": (["life", "lawson"], "#2B3A67", "#6A5A8C", "crescent", lambda: buddies(410, 188), "第一晚・晚安大阪"),
    "1230": (["life", "lawson"], "#1F2D57", "#4F4A7E", "full", lambda: buddies(410, 188) + zzz(), "玩了一整天環球影城"),
    "1231": (["lawson"], "#141B3D", "#3D3466", "", lambda: fireworks() + buddies(330, 188) + f'<text x="300" y="130" font-family="{FONT}" font-size="34" font-weight="700" fill="#FFE07A">2027</text>', "跨年後補給"),
    "0101": (["donki", "lawson"], "#24305E", "#5E4B7A", "full", lambda: kadomatsu(396) + buddies(440, 188), "元旦・あけおめ"),
    "0102": (["donki", "lawson"], "#2A2F5C", "#6B4E73", "crescent", lambda: lanterns() + buddies(410, 188), "京都回來的晚上"),
    "0103": (["donki", "lawson"], "#202A55", "#584A80", "crescent", lambda: daruma(410, 192) + buddies(448, 188), "奈良大阪一日"),
    "0104": (["life", "lawson"], "#1B2449", "#4A3F72", "full", lambda: suitcase(400, 170) + buddies(450, 188), "最後一晚・打包"),
}


def build(key):
    stores, top, bottom, moon, extra, text = DAYS[key]
    xs = [26, 206] if len(stores) == 2 else [26]
    body = "".join(store(k, x) for k, x in zip(stores, xs))
    if len(stores) == 1:
        body = store(stores[0], 60, 200)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 256" width="640" height="256" role="img" aria-label="{text}">'
            f'{sky(key, top, bottom, moon)}{ground()}{hotel()}{body}{extra()}{label(text)}</svg>\n')


def cloud(x, y, k=1.0):
    return (f'<g transform="translate({x} {y}) scale({k})"><circle cx="0" cy="0" r="14" fill="#FFFFFF"/><circle cx="16" cy="-6" r="18" fill="#FFFFFF"/>'
            f'<circle cx="34" cy="0" r="13" fill="#FFFFFF"/><rect x="-14" y="0" width="61" height="13" rx="6" fill="#FFFFFF"/></g>')


def plane(x, y, angle=0, k=1.0):
    """圓滾滾的小飛機（通用塗裝，不畫航空公司的商標）。"""
    wins = "".join(f'<circle cx="{-30 + i*13}" cy="-4" r="3.6" fill="#A9C8F0" stroke="{INK}" stroke-width="1.5"/>' for i in range(6))
    return (f'<g transform="translate({x} {y}) rotate({angle}) scale({k})">'
            f'<path d="M-8 4 l-20 26 h14 l26 -26z" fill="#D9C7A6" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
            f'<path d="M-62 -2 l-10 -30 h12 l20 26z" fill="#C9A06A" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
            f'<rect x="-70" y="-16" width="124" height="32" rx="16" fill="#FFF7E6" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M40 -14 a16 16 0 0 1 0 28" fill="#A9C8F0" stroke="{INK}" stroke-width="2.5"/>'
            f'<rect x="-66" y="6" width="104" height="4" rx="2" fill="#C9A06A"/>{wins}'
            f'<path d="M-6 -8 l-16 -22 h12 l22 22z" fill="#D9C7A6" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/></g>')


def terminal(sign):
    return (f'<g><rect x="250" y="120" width="370" height="94" rx="10" fill="#FFF7E6" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M240 124 q195 -46 390 0" fill="#A9C8F0" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<rect x="{x}" y="140" width="34" height="50" rx="4" fill="#CFE3F7" stroke="{INK}" stroke-width="2"/>' for x in range(266, 600, 44))
            + f'<rect x="370" y="168" width="130" height="46" rx="4" fill="#FFD36E" stroke="{INK}" stroke-width="2.5"/>'
            f'<rect x="352" y="126" width="166" height="22" rx="6" fill="#2B3A67" stroke="{INK}" stroke-width="2"/>'
            f'<text x="435" y="142" font-family="{FONT}" font-size="13" font-weight="700" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">{sign}</text>'
            f'<rect x="592" y="50" width="18" height="74" fill="#FFF7E6" stroke="{INK}" stroke-width="2.5"/>'
            f'<path d="M580 50 h42 l-6 -18 h-30z" fill="#A9C8F0" stroke="{INK}" stroke-width="2.5"/></g>')


def sea_ground():
    return (f'<rect y="196" width="640" height="60" fill="#7FB7D9"/>'
            + "".join(f'<path d="M{x} 212 q8 -6 16 0 t16 0" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".7"/>' for x in range(10, 240, 56))
            + f'<rect y="214" width="640" height="42" fill="#8C8682"/><rect y="214" width="640" height="4" fill="{INK}"/>'
            + "".join(f'<rect x="{x}" y="234" width="30" height="5" rx="2" fill="#FFFFFF" opacity=".8"/>' for x in range(20, 640, 64)))


def day_sky(seed):
    return (f'<defs><linearGradient id="d{seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD0F0"/><stop offset="1" stop-color="#E8F4FB"/></linearGradient></defs>'
            f'<rect width="640" height="256" fill="url(#d{seed})"/><circle cx="560" cy="40" r="20" fill="#FFE07A"/>')


def buddy_suitcases(x):
    return buddies(x, 188) + suitcase(x - 46, 176)


def dusk_life():
    """12/31 傍晚：除夕到 Life 買宵夜和元旦早餐（一家大一點的 Life）。"""
    sky_ = (f'<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B5A8E"/><stop offset=".6" stop-color="#E9A17A"/><stop offset="1" stop-color="#F6D27A"/></linearGradient></defs>'
            f'<rect width="640" height="256" fill="url(#dusk)"/><circle cx="520" cy="60" r="18" fill="#FFF1B8" opacity=".9"/>')
    bag = (f'<g><rect x="470" y="186" width="30" height="28" rx="3" fill="#FFFFFF" stroke="{INK}" stroke-width="2.5"/>'
           f'<path d="M478 186 l-6 -30" stroke="#3AA845" stroke-width="5" stroke-linecap="round"/><path d="M486 186 l2 -22" stroke="#F3B67A" stroke-width="7" stroke-linecap="round"/>'
           f'<path d="M492 186 l8 -18" stroke="#F6A5A5" stroke-width="6" stroke-linecap="round"/></g>')
    return sky_ + ground() + store("life", 60, 300) + buddies(400, 188) + bag + label("除夕傍晚・買宵夜和元旦早餐")


AIR = {
    "arrive": lambda: day_sky("a") + cloud(160, 60) + cloud(420, 40, .8) + sea_ground() + terminal("KOBE AIRPORT")
              + plane(170, 78, 8, .85) + buddy_suitcases(120) + label("12/29・抵達神戶！"),
    "checkin": lambda: day_sky("c") + cloud(90, 50) + cloud(330, 34, .7) + sea_ground() + terminal("DEPARTURES")
               + buddy_suitcases(120) + label("1/5・辦登機、退稅"),
    "takeoff": lambda: day_sky("t") + cloud(60, 90) + cloud(250, 50, .9) + cloud(470, 110, .7) + sea_ground()
               + plane(360, 110, -14, 1.3) + label("JX835・回家囉"),
}


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for k in DAYS:
        (OUT / f"night-{k}.svg").write_text(build(k), encoding="utf-8")
        print(OUT / f"night-{k}.svg")
    (OUT / "life-1231.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 256" width="640" height="256" role="img">{dusk_life()}</svg>\n', encoding="utf-8")
    for k, f in AIR.items():
        (OUT / f"air-{k}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 256" width="640" height="256" role="img">{f()}</svg>\n', encoding="utf-8")
        print(OUT / f"air-{k}.svg")
