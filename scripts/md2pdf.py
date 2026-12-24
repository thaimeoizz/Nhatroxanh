#!/usr/bin/env python3
"""Chuyen doi BAO_CAO_CSDL.md thanh PDF (ho tro tieng Viet) bang fpdf2."""
import re
from fpdf import FPDF

SRC = "BAO_CAO_CSDL.md"
OUT = "BAO_CAO_CSDL.pdf"
FONT_DIR = "/usr/share/fonts/truetype/dejavu"

BOLD = f"{FONT_DIR}/DejaVuSans-Bold.ttf"
REG = f"{FONT_DIR}/DejaVuSans.ttf"


class PDF(FPDF):
    def header(self):
        if self.page_no() == 1:
            return
        self.set_font("reg", "", 8)
        self.set_text_color(140, 140, 140)
        self.cell(0, 6, "Nha Tro Xanh - Bao cao de tai & Co so du lieu", align="R")
        self.ln(8)
        self.set_draw_color(220, 220, 220)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(2)

    def footer(self):
        self.set_y(-12)
        self.set_font("reg", "", 8)
        self.set_text_color(140, 140, 140)
        self.cell(0, 8, f"Trang {self.page_no()}", align="C")


pdf = PDF(orientation="P", unit="mm", format="A4")
pdf.add_font("reg", "", REG)
pdf.add_font("reg", "B", BOLD)
pdf.set_auto_page_break(auto=True, margin=18)
pdf.add_page()


def inline(text, size=9):
    """Xu ly **bold** va `code` trong mot doan van ban, tu dong xuong dong."""
    for part in re.split(r"(\*\*.+?\*\*|`.+?`)", text):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            pdf.set_font("reg", "B", size)
            pdf.write(size * 0.5, clean_md(part[2:-2]))
        elif part.startswith("`") and part.endswith("`"):
            pdf.set_font("reg", "B", size - 0.5)
            pdf.write(size * 0.5, part[1:-1])
        else:
            pdf.set_font("reg", "", size)
            pdf.write(size * 0.5, part)
    pdf.ln(size * 0.68)


def count_lines(text, width, size):
    return len(pdf.multi_cell(width, size * 0.46, text, dry_run=True, output="LINES"))


def clean_md(text):
    """Bo danh dau **bold** va `code` khi chen vao o bang / title."""
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"`(.+?)`", r"\1", text)
    return text.strip()


lines = open(SRC, encoding="utf-8").read().split("\n")
i = 0
while i < len(lines):
    line = lines[i]

    # ----- bang markdown -----
    if line.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[\s:|-]+\|$", lines[i + 1].strip()):
        rows = []
        while i < len(lines) and lines[i].startswith("|"):
            cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
            if not re.match(r"^[\s:|-]+$", "".join(cells)):
                rows.append(cells)
            i += 1
        if rows:
            ncol = len(rows[0])
            width = 190 / ncol
            for ridx, row in enumerate(rows):
                y0 = pdf.get_y()
                clean = [clean_md(c) for c in row]
                heights = [max(1, count_lines(c, width - 2, 7.5)) for c in clean]
                hmax = max(heights) * 3.3 + 2.5
                if y0 + hmax > 276:
                    pdf.add_page()
                    y0 = pdf.get_y()
                for cidx, c in enumerate(clean):
                    x = 10 + cidx * width
                    pdf.set_xy(x, y0)
                    pdf.set_fill_color(235, 240, 245) if ridx == 0 else pdf.set_fill_color(255, 255, 255)
                    pdf.set_font("reg", "B" if ridx == 0 else "", 7.5)
                    pdf.rect(x, y0, width, hmax, style="DF")
                    pdf.set_xy(x + 1, y0 + 1)
                    pdf.multi_cell(width - 2, 3.3, c, border=0, align="L")
                pdf.set_xy(10, y0 + hmax)
            pdf.ln(3)
        continue

    # ----- khoi code -----
    if line.startswith("```"):
        i += 1
        code = []
        while i < len(lines) and not lines[i].startswith("```"):
            code.append(lines[i])
            i += 1
        i += 1
        pdf.ln(1)
        pdf.set_fill_color(245, 246, 248)
        for cl in code:
            if pdf.get_y() > 272:
                pdf.add_page()
            pdf.set_x(12)
            pdf.set_font("reg", "", 7.5)
            pdf.set_text_color(30, 30, 30)
            pdf.cell(186, 4.2, cl[:150], fill=True, new_x="LMARGIN", new_y="NEXT")
        pdf.ln(3)
        continue

    if line.startswith("### "):
        pdf.ln(1)
        pdf.set_font("reg", "B", 10)
        pdf.set_text_color(30, 60, 100)
        pdf.multi_cell(0, 5.5, line[4:].strip())
        pdf.ln(0.5)
    elif line.startswith("## "):
        pdf.ln(2)
        pdf.set_font("reg", "B", 13)
        pdf.set_text_color(20, 50, 90)
        pdf.multi_cell(0, 6.5, line[3:].strip())
        pdf.ln(1)
    elif line.startswith("# "):
        pdf.ln(2)
        pdf.set_font("reg", "B", 18)
        pdf.set_text_color(15, 40, 80)
        pdf.multi_cell(0, 9, line[2:].strip())
        pdf.ln(2)
    elif re.match(r"^-{3,}$", line.strip()):
        pdf.ln(2)
        pdf.set_draw_color(210, 210, 210)
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())
        pdf.ln(2)
    elif line.startswith("- "):
        pdf.set_x(13)
        pdf.set_text_color(40, 40, 40)
        pdf.set_font("reg", "", 9)
        pdf.write(4.5, "•  ")
        inline(line[2:].strip())
    elif re.match(r"^\d+\.\s", line):
        pdf.set_x(13)
        pdf.set_text_color(40, 40, 40)
        pdf.set_font("reg", "", 9)
        pdf.write(4.5, line.strip()[: line.strip().index(".") + 1] + " ")
        inline(re.sub(r"^\d+\.\s", "", line.strip()))
    elif line.strip() == "":
        pdf.ln(2)
    else:
        pdf.set_text_color(40, 40, 40)
        inline(line.strip())
    i += 1

pdf.output(OUT)
print("da tao:", OUT)
