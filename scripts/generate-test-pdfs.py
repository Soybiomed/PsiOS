"""==========================================================================
PsiOS . Generador de PDFs de tests clinicos (estilo test de Harris)
--------------------------------------------------------------------------
Lee scratch/tests.json (exportado desde clinical-tests-data.js) y genera
un PDF por instrumento en la carpeta TEST/, con formato de ficha clinica
neutral (logo en esquina superior, tablas, colores neutros).

Uso:  python scripts/generate-test-pdfs.py
=========================================================================="""
import json
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
JSON_PATH = os.path.join(ROOT, "scratch", "tests.json")
OUT_DIR = os.path.join(ROOT, "TEST")
LOGO_PATH = os.path.join(ROOT, "scripts", "logo_psi.png")

PAGE_W, PAGE_H = A4
MARGIN = 14 * mm

NEUTRAL_DARK = colors.HexColor("#1f2937")
NEUTRAL_GRAY = colors.HexColor("#6b7280")
NEUTRAL_LIGHT = colors.HexColor("#d1d5db")
NEUTRAL_BG = colors.HexColor("#f3f4f6")

styles = getSampleStyleSheet()
title_style = ParagraphStyle("title", parent=styles["Heading1"], fontSize=13,
                             textColor=NEUTRAL_DARK, spaceAfter=2, leading=16,
                             fontName="Helvetica-Bold")
subtitle_style = ParagraphStyle("subtitle", parent=styles["Normal"], fontSize=9,
                                textColor=NEUTRAL_GRAY, spaceAfter=6, leading=11)
section_style = ParagraphStyle("section", parent=styles["Heading2"], fontSize=11,
                              textColor=NEUTRAL_DARK, spaceBefore=8, spaceAfter=3,
                              fontName="Helvetica-Bold")
body_style = ParagraphStyle("body", parent=styles["Normal"], fontSize=9,
                            textColor=NEUTRAL_DARK, leading=11.5, spaceAfter=3)
small_style = ParagraphStyle("small", parent=styles["Normal"], fontSize=8,
                             textColor=NEUTRAL_GRAY, leading=10, spaceAfter=2)


def safe(s):
    return (str(s) if s is not None else "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def build_pdf(defn):
    file_name = defn["pdfFile"]
    out_path = os.path.join(OUT_DIR, file_name)
    doc = SimpleDocTemplate(out_path, pagesize=A4,
                            leftMargin=MARGIN, rightMargin=MARGIN,
                            topMargin=12 * mm, bottomMargin=12 * mm)
    story = []

    # ---- Encabezado con logo ----
    logo_cell = ""
    if os.path.exists(LOGO_PATH):
        logo_cell = Image(LOGO_PATH, width=42, height=18)
    title_cell = Paragraph(safe(defn["title"]), title_style)
    header_table = Table([[logo_cell, title_cell]], colWidths=[46, None])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    story.append(header_table)
    if defn.get("author"):
        ed = defn.get("details", {}).get("edition")
        sub = safe(defn["author"]) + (" - " + safe(ed) if ed else "")
        story.append(Paragraph(sub, subtitle_style))
    story.append(Spacer(1, 4))

    # ---- Ficha del paciente ----
    pf_rows = []
    pf_rows.append([Paragraph("Nombre y apellidos:", body_style),
                    Paragraph("______________________________________________", body_style)])
    pf_rows.append([Paragraph("Edad / curso:", body_style),
                    Paragraph("____________________     Fecha: ____________________", body_style)])
    pf_rows.append([Paragraph("Evaluador / profesional:", body_style),
                    Paragraph("______________________________________________", body_style)])
    pf_table = Table(pf_rows, colWidths=[40 * mm, None])
    pf_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
    ]))
    story.append(pf_table)
    story.append(Spacer(1, 4))

    # ---- Resumen y consigna ----
    if defn.get("summary"):
        story.append(Paragraph(safe(defn["summary"]), body_style))
    if defn.get("instructions"):
        story.append(Paragraph("<b>Consigna:</b> " + safe(defn["instructions"]), small_style))
    story.append(Spacer(1, 4))

    # ---- Secciones e items ----
    for section in (defn.get("sections") or []):
        items = section.get("items", [])
        has_options = any(it.get("options") for it in items)
        if has_options:
            opts0 = items[0].get("options", [])
            col_labels = [o["label"] for o in opts0]
            story.append(Paragraph(safe(section["title"]), section_style))
            if section.get("instruction"):
                story.append(Paragraph(safe(section["instruction"]), small_style))
            header_cells = [Paragraph("<b>Item</b>", small_style)] + \
                           [Paragraph(safe(l), small_style) for l in col_labels] + \
                           [Paragraph("<b>Obs.</b>", small_style)]
            rows = [header_cells]
            for it in items:
                cells = [Paragraph(safe(it["text"]), body_style)]
                for o in (it.get("options") or opts0):
                    cells.append(Paragraph("[  ]", body_style))
                while len(cells) < len(header_cells) - 1:
                    cells.append(Paragraph("-", small_style))
                cells.append(Paragraph("_____", small_style))
                rows.append(cells)
            total_fixed = 12 * mm * len(col_labels) + 22 * mm
            text_width = PAGE_W - 2 * MARGIN - total_fixed
            col_widths = [text_width] + [12 * mm] * len(col_labels) + [22 * mm]
            tbl = Table(rows, colWidths=col_widths, repeatRows=1)
            tbl.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), NEUTRAL_BG),
                ("TEXTCOLOR", (0, 0), (-1, -1), NEUTRAL_DARK),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("ALIGN", (1, 0), (-2, -1), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("GRID", (0, 0), (-1, -1), 0.4, NEUTRAL_LIGHT),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ]))
            story.append(tbl)
            story.append(Spacer(1, 6))
        else:
            story.append(Paragraph(safe(section["title"]), section_style))
            if section.get("instruction"):
                story.append(Paragraph(safe(section["instruction"]), small_style))
            for it in items:
                story.append(Paragraph(safe(it["text"]), body_style))
                story.append(Paragraph("______________________________________________", small_style))
                story.append(Spacer(1, 2))

    # ---- Resultado ----
    story.append(Spacer(1, 6))
    story.append(Paragraph("Resultado e interpretacion", section_style))
    maxv = defn.get("scoring", {}).get("max")
    res_rows = [
        [Paragraph("<b>Puntuacion total</b>", body_style),
         Paragraph(("________ / " + str(maxv)) if maxv is not None else "________________", body_style)],
        [Paragraph("<b>Nivel / interpretacion</b>", body_style),
         Paragraph("________________________________________________", body_style)],
        [Paragraph("<b>Observaciones</b>", body_style),
         Paragraph("____________________________________________________________", body_style)],
    ]
    res_table = Table(res_rows, colWidths=[42 * mm, None])
    res_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), NEUTRAL_BG),
        ("BOX", (0, 0), (-1, -1), 0.6, NEUTRAL_LIGHT),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, NEUTRAL_LIGHT),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(res_table)

    if defn.get("details", {}).get("clinicalGuidance"):
        story.append(Spacer(1, 4))
        story.append(Paragraph("<b>Orientacion clinica:</b> " + safe(defn["details"]["clinicalGuidance"]), small_style))

    # ---- Referencias ----
    if defn.get("references"):
        story.append(Spacer(1, 4))
        story.append(Paragraph("Referencias", ParagraphStyle("refh", parent=small_style, fontName="Helvetica-Bold",
                                                            textColor=NEUTRAL_DARK, fontSize=9)))
        for ref in defn["references"]:
            story.append(Paragraph(safe(ref), small_style))

    story.append(Spacer(1, 6))
    story.append(Paragraph("PsiOS - Plantilla de registro y cribado. No sustituye el manual original, "
                           "los baremos locales ni el juicio clinico profesional.", small_style))

    doc.build(story)
    print("  " + file_name)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(JSON_PATH, encoding="utf-8") as f:
        tests = json.load(f)
    count = 0
    for defn in tests:
        build_pdf(defn)
        count += 1
    print("\n%d PDFs generados en %s" % (count, os.path.relpath(OUT_DIR, ROOT)))


if __name__ == "__main__":
    main()
