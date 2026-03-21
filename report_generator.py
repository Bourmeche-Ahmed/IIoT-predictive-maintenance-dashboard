from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import KeepTogether
from datetime import datetime
import io

def generate_report(factory_name, machines_data, alerts):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(A4),
        rightMargin=1.5*cm, leftMargin=1.5*cm,
        topMargin=1.5*cm, bottomMargin=1.5*cm)

    page_width = landscape(A4)[0] - 3*cm

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle('title',
        fontSize=20, fontName='Helvetica-Bold',
        textColor=colors.HexColor('#2c2c2a'),
        spaceAfter=4)
    subtitle_style = ParagraphStyle('subtitle',
        fontSize=10, fontName='Helvetica',
        textColor=colors.HexColor('#888780'),
        spaceAfter=16)
    heading_style = ParagraphStyle('heading',
        fontSize=12, fontName='Helvetica-Bold',
        textColor=colors.HexColor('#2c2c2a'),
        spaceBefore=14, spaceAfter=6)
    normal_style = ParagraphStyle('normal',
        fontSize=9, fontName='Helvetica',
        textColor=colors.HexColor('#2c2c2a'),
        spaceAfter=4)
    footer_style = ParagraphStyle('footer',
        fontSize=7, fontName='Helvetica',
        textColor=colors.HexColor('#888780'),
        alignment=TA_CENTER)
    small_style = ParagraphStyle('small',
        fontSize=8, fontName='Helvetica',
        textColor=colors.HexColor('#2c2c2a'),
        leading=10)

    elements = []

    elements.append(Paragraph(f"Maintenance Report — {factory_name}", title_style))
    elements.append(Paragraph(
        f"Generated on {datetime.now().strftime('%A, %B %d %Y at %H:%M')}  |  "
        f"{len([v for v in machines_data.values() if v])} machines monitored  |  "
        f"{len(alerts)} anomalies recorded",
        subtitle_style))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#d3d1c7')))
    elements.append(Spacer(1, 0.3*cm))

    elements.append(Paragraph("Machine Health Summary", heading_style))

    col_w = page_width / 5
    health_data = [["Machine", "Status", "Health Score", "Last Fault Type", "Anomaly Score"]]
    for key, data in machines_data.items():
        if not data:
            continue
        health_data.append([
            Paragraph(str(data.get("machine_id", key)), small_style),
            Paragraph(str(data.get("status", "—")), small_style),
            Paragraph(str(data.get("health", "—")), small_style),
            Paragraph(str(data.get("fault_type") or "None"), small_style),
            Paragraph(str(data.get("score", "—")), small_style),
        ])

    health_table = Table(health_data, colWidths=[col_w] * 5)
    health_table.setStyle(TableStyle([
        ('BACKGROUND',    (0,0), (-1,0), colors.HexColor('#2c2c2a')),
        ('TEXTCOLOR',     (0,0), (-1,0), colors.white),
        ('FONTNAME',      (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE',      (0,0), (-1,0), 9),
        ('ROWBACKGROUNDS',(0,1), (-1,-1), [colors.HexColor('#f9f8f4'), colors.white]),
        ('GRID',          (0,0), (-1,-1), 0.3, colors.HexColor('#d3d1c7')),
        ('TOPPADDING',    (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING',   (0,0), (-1,-1), 8),
        ('RIGHTPADDING',  (0,0), (-1,-1), 8),
        ('VALIGN',        (0,0), (-1,-1), 'MIDDLE'),
    ]))
    elements.append(health_table)
    elements.append(Spacer(1, 0.4*cm))

    elements.append(Paragraph("Anomaly Log", heading_style))

    if not alerts:
        elements.append(Paragraph("No anomalies detected during this session.", normal_style))
    else:
        col_widths = [
            page_width * 0.08,
            page_width * 0.10,
            page_width * 0.09,
            page_width * 0.12,
            page_width * 0.08,
            page_width * 0.08,
            page_width * 0.08,
            page_width * 0.08,
            page_width * 0.29,
        ]

        alert_data = [[
            Paragraph("Time", small_style),
            Paragraph("Machine", small_style),
            Paragraph("Severity", small_style),
            Paragraph("Fault Type", small_style),
            Paragraph("Temp (°C)", small_style),
            Paragraph("Vibration", small_style),
            Paragraph("Pressure", small_style),
            Paragraph("Score", small_style),
            Paragraph("Recommendation", small_style),
        ]]

        for a in alerts[:30]:
            rec = a.get("recommendation") or "—"
            alert_data.append([
                Paragraph(str(a.get("timestamp", ""))[-8:], small_style),
                Paragraph(str(a.get("machine_id", "—")), small_style),
                Paragraph(str(a.get("severity", "—")), small_style),
                Paragraph(str(a.get("fault_type") or "—"), small_style),
                Paragraph(str(a.get("temperature", "—")), small_style),
                Paragraph(str(a.get("vibration", "—")), small_style),
                Paragraph(str(a.get("pressure", "—")), small_style),
                Paragraph(str(a.get("score", "—")), small_style),
                Paragraph(rec, small_style),
            ])

        alert_table = Table(alert_data, colWidths=col_widths, repeatRows=1)
        alert_table.setStyle(TableStyle([
            ('BACKGROUND',    (0,0), (-1,0), colors.HexColor('#534AB7')),
            ('TEXTCOLOR',     (0,0), (-1,0), colors.white),
            ('FONTNAME',      (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE',      (0,0), (-1,0), 8),
            ('ROWBACKGROUNDS',(0,1), (-1,-1), [colors.HexColor('#f9f8f4'), colors.white]),
            ('GRID',          (0,0), (-1,-1), 0.3, colors.HexColor('#d3d1c7')),
            ('TOPPADDING',    (0,0), (-1,-1), 5),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
            ('LEFTPADDING',   (0,0), (-1,-1), 6),
            ('RIGHTPADDING',  (0,0), (-1,-1), 6),
            ('VALIGN',        (0,0), (-1,-1), 'TOP'),
        ]))
        elements.append(alert_table)

    elements.append(Spacer(1, 0.5*cm))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#d3d1c7')))
    elements.append(Spacer(1, 0.2*cm))
    elements.append(Paragraph(
        f"Generated by IIoT Predictive Maintenance Platform  |  {factory_name}  |  {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        footer_style
    ))

    doc.build(elements)
    buffer.seek(0)
    return buffer