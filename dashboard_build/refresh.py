"""Rebuild the dashboards. Run from this folder:  python refresh.py
Writes  ../jpc_dashboard.html          (JPC data + state capacity; safe to share)
        ../jpc_dashboard_private.html  (adds the JSW HR Strategy deck utilisation tab; internal only)
Needs: pymupdf, pandas, openpyxl.
Reads the Trade Report PDFs (or, where a month has none, the Monthly Report PDF) and jpc_consolidated.xlsx one level up.
Adding a month: put the PDFs in the folder above, add the month to MONTHS in trade_extract.py and to the MON / CUM lists
in build.py, and to RMS / PERIODS (and nmon, idx) in flow_build.py; the interface reads everything else from data.json."""
import subprocess, sys, base64, os
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
subprocess.run([sys.executable, "trade_extract.py", "..", "trade.json"], check=True)
subprocess.run([sys.executable, "build.py"], check=True)

def read(p): return open(p, encoding="utf-8").read()
def font(name, fam, weights):
    b = base64.b64encode(open(os.path.join("fonts", name), "rb").read()).decode()
    return (f'@font-face{{font-family:"{fam}";font-style:normal;font-weight:{weights};font-display:swap;'
            f'src:url(data:font/woff2;base64,{b}) format("woff2")}}\n')
fonts = font("source-serif-4-latin.woff2", "Source Serif 4", "200 900") + font("source-sans-3-latin.woff2", "Source Sans 3", "200 900")
data = read("data.json").replace("</", "<\\/")
tpl = read("ui/template.html")

def build(private, out):
    js = f"const PRIVATE={'true' if private else 'false'};\n" + "\n".join(
        read(f"ui/{m}.js") for m in (["core", "compete", "trade", "flow", "capacity"] + (["deck"] if private else []) + ["main"]))
    js = js.replace("__DATA__", data)
    title = "JPC Steel Dashboard" + (" (internal)" if private else "")
    html = tpl.replace("__TITLE__", title).replace("__H1__", title).replace("/*__FONTS__*/", fonts).replace("/*__JS__*/", js)
    open(out, "w", encoding="utf-8").write(html)
    print("wrote", out, round(len(html) / 1024), "KB")
build(False, "../jpc_dashboard.html")
if os.path.exists("ui/deck.js"): build(True, "../jpc_dashboard_private.html")   # deck.js holds internal JSW figures and is not kept in the public repo
